const path = require("path");
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const { createUser, findUserByEmail, createBooking } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "..", "public");
const PRIVATE_DIR = path.join(__dirname, "..", "private");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    name: "orchid_sid",
    secret: process.env.SESSION_SECRET || "replace-with-a-long-random-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, savedHex] = stored.split(":");
  if (!salt || !savedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const saved = Buffer.from(savedHex, "hex");
  return derived.length === saved.length && crypto.timingSafeEqual(derived, saved);
}

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/#login");
  }
  next();
}

app.use(express.static(PUBLIC_DIR));

app.get(["/about", "/about.html"], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "about.html"));
});

app.post("/register", async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const confirm = req.body.confirm_password;

    if (!name || !email || password.length < 8) {
      return res.redirect("/?error=short_password#register");
    }
    if (confirm !== undefined && password !== confirm) {
      return res.redirect("/?error=password_mismatch#register");
    }

    await createUser({ name, email, passwordHash: hashPassword(password) });
    return res.redirect("/?success=registered#login");
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT") {
      return res.redirect("/?error=email_exists#register");
    }
    console.error(err);
    return res.redirect("/?error=server#register");
  }
});

app.post("/login", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const user = await findUserByEmail(email);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.redirect("/?error=invalid_login#login");
    }

    req.session.userId = user.id;
    req.session.userName = user.name;
    return res.redirect("/booking");
  } catch (err) {
    console.error(err);
    return res.redirect("/?error=server#login");
  }
});

app.get(["/booking", "/booking.html", "/book", "/book.html"], requireLogin, (req, res) => {
  res.sendFile(path.join(PRIVATE_DIR, "booking.html"));
});

app.post("/book", requireLogin, async (req, res) => {
  try {
    const customerName = (req.body.name || "").trim();
    const phone = (req.body.phone || "").trim();
    const service = (req.body.service || "").trim();
    const bookingDate = (req.body.date || req.body.booking_date || "").trim();
    const location = (req.body.location || "").trim();

    if (!customerName || !phone || !service || !bookingDate || !location) {
      return res.status(400).send("Complete all booking fields.");
    }

    await createBooking({
      userId: req.session.userId,
      customerName,
      phone,
      service,
      bookingDate,
      location,
    });
    return res.redirect("/booking?booked=1");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Could not save booking.");
  }
});

app.use((req, res) => {
  if (!req.session.userId) {
    return res.redirect("/#login");
  }
  return res.status(404).send("Page not found");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

