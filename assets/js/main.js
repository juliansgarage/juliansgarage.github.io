const GARAGE_WHATSAPP_NUMBER = "353851551715";
const MIN_PHONE_DIGITS = 7;

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");

function setNavOpen(isOpen) {
  siteNav.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  navToggle.querySelector("use").setAttribute("href", isOpen ? "#i-close" : "#i-menu");
}

navToggle.addEventListener("click", () => {
  setNavOpen(!siteNav.classList.contains("is-open"));
});

siteNav.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    setNavOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    setNavOpen(false);
    navToggle.focus();
  }
});

document.getElementById("year").textContent = String(new Date().getFullYear());

const form = document.getElementById("booking-form");
const statusEl = document.getElementById("form-status");
const dateInput = document.getElementById("date");
const serviceSelect = document.getElementById("service");

dateInput.min = new Date().toISOString().slice(0, 10);

document.querySelectorAll("[data-service]").forEach((card) => {
  card.addEventListener("click", () => {
    const wanted = card.dataset.service;
    const option = [...serviceSelect.options].find((opt) => opt.value === wanted || opt.text === wanted);
    if (option) {
      serviceSelect.value = option.value || option.text;
    }
  });
});

const validators = {
  name: (value) => (value.trim().length >= 2 ? "" : "Please enter your name."),
  phone: (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return "Please enter a phone number.";
    return digits.length >= MIN_PHONE_DIGITS ? "" : "That phone number looks too short.";
  },
};

function fieldFor(name) {
  return form.elements[name];
}

function showFieldError(name, message) {
  const field = fieldFor(name).closest(".field");
  const errorEl = form.querySelector(`[data-error-for="${name}"]`);
  field.classList.toggle("is-invalid", Boolean(message));
  errorEl.textContent = message;
  fieldFor(name).setAttribute("aria-invalid", String(Boolean(message)));
}

function validateForm() {
  let firstInvalid = null;
  for (const [name, validate] of Object.entries(validators)) {
    const message = validate(fieldFor(name).value);
    showFieldError(name, message);
    if (message && !firstInvalid) firstInvalid = fieldFor(name);
  }
  return firstInvalid;
}

form.querySelectorAll("input, textarea").forEach((input) => {
  input.addEventListener("blur", () => {
    if (validators[input.name]) {
      showFieldError(input.name, validators[input.name](input.value));
    }
  });
});

function formatDate(isoDate) {
  if (!isoDate) return "No preferred date";
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function buildWhatsAppMessage(data) {
  const lines = [
    "Appointment request from the website",
    "",
    `Name: ${data.name.trim()}`,
    `Phone: ${data.phone.trim()}`,
    `Registration: ${data.registration.trim() || "Not given"}`,
    `Service: ${data.service || "Not selected"}`,
    `Preferred date: ${formatDate(data.date)}`,
  ];
  const note = data.message.trim();
  if (note) lines.push(`Message: ${note}`);
  return lines.join("\n");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const firstInvalid = validateForm();
  if (firstInvalid) {
    statusEl.className = "form-status is-error";
    statusEl.textContent = "Please check the highlighted fields.";
    firstInvalid.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  const url = `https://wa.me/${GARAGE_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(data))}`;
  window.open(url, "_blank", "noopener");

  statusEl.className = "form-status is-success";
  statusEl.textContent = "Thanks! Your request is ready to send on WhatsApp. The garage will confirm your appointment.";
  form.reset();
  dateInput.min = new Date().toISOString().slice(0, 10);
});
