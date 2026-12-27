const crypto = require("crypto");
const express = require("express");
const session = require("express-session");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-in-env",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // Blocks page JavaScript from reading the cookie
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  return crypto.timingSafeEqual(derived, keyBuf);
}

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).send("Fill all fields (password min 8 characters).");
  }
 
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  // Replace with your DB query (e.g., mysql2 pool.execute)
  await saveUserToDb({ name: name.trim(), email: normalizedEmail, passwordHash });
  res.redirect("/auth.html#login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await findUserByEmail(email.trim().toLowerCase());

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).send("Invalid email or password.");
  }

  req.session.userId = user.id;
  req.session.userName = user.name;
  res.redirect("/dashboard");
});

