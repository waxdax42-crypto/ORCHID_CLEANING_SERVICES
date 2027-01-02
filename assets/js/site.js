/*
 * Orchid Cleaning Services — site settings
 * Update whatsappNumber here if the business WhatsApp line differs from its phone line.
 * Use Kenya's country code without a leading + sign (example: 2547XXXXXXXX).
 */
const ORCHID_CONTACT = {
  phoneDisplay: "0745 541 059",
  phoneLink: "+254745541059",
  whatsappNumber: "254745541059", // provisional: assumed to be the supplied phone number
  email: "emmanuelopondo03@gmail.com"
};

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });

  document.addEventListener("click", (event) => {
    if (!primaryNav.classList.contains("is-open")) return;
    if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) {
      primaryNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    }
  });
}

// Keep contact links and their visible labels in sync with the single settings object.
document.querySelectorAll("[data-phone-display]").forEach((element) => {
  element.textContent = ORCHID_CONTACT.phoneDisplay;
});
document.querySelectorAll("[data-email-display]").forEach((element) => {
  element.textContent = ORCHID_CONTACT.email;
});
// Keep phone, WhatsApp and email links in sync with the single settings object.
document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
  link.href = `tel:${ORCHID_CONTACT.phoneLink}`;
});
document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
  link.href = `mailto:${ORCHID_CONTACT.email}`;
});
document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
  link.href = `https://wa.me/${ORCHID_CONTACT.whatsappNumber}`;
});

// Set the current year automatically.
const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Service-card links take the selected service into the request form.
document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const serviceSelect = document.querySelector("#service-type");
    if (serviceSelect) serviceSelect.value = link.dataset.service;
  });
});

const bookingForm = document.querySelector("#booking-form");
const whatsappField = document.querySelector("#whatsapp-field");
const emailField = document.querySelector("#email-field");
const whatsappInput = document.querySelector("#customer-whatsapp");
const emailInput = document.querySelector("#customer-email");
const feedback = document.querySelector("#form-feedback");
const copyButton = document.querySelector("#copy-request");
let latestRequestText = "";

function selectedContactMethod() {
  return document.querySelector('input[name="contact-method"]:checked')?.value || "whatsapp";
}

function updateContactFields() {
  const method = selectedContactMethod();
  const useEmail = method === "email";

  whatsappField.hidden = useEmail;
  emailField.hidden = !useEmail;
  whatsappInput.disabled = useEmail;
  whatsappInput.required = !useEmail;
  emailInput.disabled = !useEmail;
  emailInput.required = useEmail;
  feedback.textContent = useEmail
    ? "Your details are not stored on this website. An email draft will open for you to review and send."
    : "Your details are not stored on this website. WhatsApp will open with your request ready for you to review and send.";
}

document.querySelectorAll('input[name="contact-method"]').forEach((radio) => {
  radio.addEventListener("change", updateContactFields);
});
updateContactFields();

function getBookingData() {
  const data = new FormData(bookingForm);
  const method = selectedContactMethod();
  const contact = method === "email" ? data.get("email") : data.get("whatsapp");
  return {
    name: String(data.get("name") || "").trim(),
    service: String(data.get("service") || "").trim(),
    date: String(data.get("date") || "").trim(),
    location: String(data.get("location") || "").trim(),
    method,
    contact: String(contact || "").trim(),
    details: String(data.get("details") || "").trim()
  };
}

function makeRequestMessage(request) {
  return [
    "Hello Orchid Cleaning Services,",
    "I would like to request a cleaning service.",
    "",
    `Name: ${request.name}`,
    `Service: ${request.service}`,
    `Preferred date: ${request.date}`,
    `Location: ${request.location}`,
    `${request.method === "email" ? "Email" : "WhatsApp number"}: ${request.contact}`,
    request.details ? `Additional details: ${request.details}` : "",
    "",
    "Please let me know the next steps and availability."
  ].filter(Boolean).join("\n");
}

function validateBookingForm() {
  const controls = [...bookingForm.querySelectorAll("input[required], select[required]")]
    .filter((field) => !field.disabled);
  let firstInvalid = null;

  controls.forEach((field) => {
    const valid = field.checkValidity();
    field.setAttribute("aria-invalid", String(!valid));
    if (!valid && !firstInvalid) firstInvalid = field;
  });

  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.reportValidity();
    return false;
  }
  return true;
}

bookingForm?.addEventListener("input", (event) => {
  if (event.target.matches("input, select, textarea")) {
    event.target.removeAttribute("aria-invalid");
  }
});

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateBookingForm()) return;

  const request = getBookingData();
  latestRequestText = makeRequestMessage(request);

  if (request.method === "whatsapp") {
    const whatsappUrl = `https://wa.me/${ORCHID_CONTACT.whatsappNumber}?text=${encodeURIComponent(latestRequestText)}`;
    const openedWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!openedWindow) window.location.href = whatsappUrl;
    feedback.textContent = "WhatsApp has been opened with your request. Please review the details and press Send to submit it to Orchid.";
  } else {
    const subject = encodeURIComponent(`Cleaning service request — ${request.service}`);
    const body = encodeURIComponent(latestRequestText);
    window.location.href = `mailto:${ORCHID_CONTACT.email}?subject=${subject}&body=${body}`;
    feedback.textContent = "Your email application should open with the request prepared. Review the message and press Send. If no email application opens, use ‘Copy request details instead’ and paste the text into your email.";
  }
});

copyButton?.addEventListener("click", async () => {
  if (!validateBookingForm()) return;
  latestRequestText = makeRequestMessage(getBookingData());

  try {
    await navigator.clipboard.writeText(latestRequestText);
    feedback.textContent = "Booking details copied. Paste them into a WhatsApp message or email to Orchid.";
  } catch (error) {
    // Fallback for browsers that do not grant clipboard access on the current page.
    const textArea = document.createElement("textarea");
    textArea.value = latestRequestText;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "absolute";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand("copy");
    textArea.remove();
    feedback.textContent = copied
      ? "Booking details copied. Paste them into a WhatsApp message or email to Orchid."
      : "Copy was not available in this browser. Please use the WhatsApp or email option above.";
  }
});

// Prevent selecting a preferred date in the past.
const dateInput = document.querySelector("#preferred-date");
if (dateInput) {
  const localToday = new Date();
  const offset = localToday.getTimezoneOffset();
  const localDate = new Date(localToday.getTime() - offset * 60000).toISOString().slice(0, 10);
  dateInput.min = localDate;
}
