
"use strict";

// ==========================================
// ALBRIGHT DIGITAL - WHATSAPP CONTACT SYSTEM
// ==========================================

// YOUR WHATSAPP BUSINESS/RECEIVING NUMBER
const WHATSAPP_NUMBER = "256784432402";

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

// ------------------------------------------
// MOBILE NAVIGATION
// ------------------------------------------

const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

if (menuToggle && navbar) {
  menuToggle.addEventListener("click", () => {
    navbar.classList.toggle("active");

    menuToggle.setAttribute(
      "aria-expanded",
      navbar.classList.contains("active")
    );
  });

  navbar.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navbar.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ------------------------------------------
// WHATSAPP CONTACT FORM
// ------------------------------------------

if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value.trim();

    // Validate fields
    if (!name || !phone || !email || !subject || !message) {
      formStatus.textContent = "Please complete all fields.";
      return;
    }

    // Basic phone number validation
    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      formStatus.textContent =
        "Please enter a valid phone number with country code.";
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      return;
    }

    // Build WhatsApp message
    const whatsappMessage = `
ALBRIGHT DIGITAL
NEW WEBSITE ENQUIRY
----------------------------

SENDER INFORMATION

Full Name: ${name}
Phone / WhatsApp: ${phone}
Email: ${email}

SUBJECT
${subject}

MESSAGE
${message}

----------------------------
Sent from ALBRIGHT DIGITAL Contact Page.
    `.trim();

    // Create WhatsApp link
    const whatsappURL =
      "https://api.whatsapp.com/send?phone=" +
      WHATSAPP_NUMBER +
      "&text=" +
      encodeURIComponent(whatsappMessage);

    formStatus.textContent = "Opening WhatsApp. Please tap Send there.";

    // Open WhatsApp
    window.location.assign(whatsappURL);
  });
}

// ------------------------------------------
// CURRENT YEAR
// ------------------------------------------

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ------------------------------------------
// BACK TO TOP
// ------------------------------------------

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}
