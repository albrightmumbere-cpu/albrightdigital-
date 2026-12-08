
"use strict";

// =====================================
// ALBRIGHT DIGITAL - AUTHENTICATION
// =====================================

// Login elements
const loginForm = document.getElementById("loginForm");
const username = document.getElementById("username");
const password = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");
const togglePassword = document.getElementById("togglePassword");

// Development login credentials
const ADMIN_USERNAME = "albrightadmin";
const ADMIN_PASSWORD = "Albright@2026";

const SECURITY_STORAGE = "albrightSecurityEvents";

// Display login messages
function showLoginMessage(message, color) {
  if (!loginMessage) return;

  loginMessage.textContent = message;
  loginMessage.style.color = color;
}

// Record failed login locally
function recordFailedLogin() {
  let events = [];

  try {
    events = JSON.parse(
      localStorage.getItem(SECURITY_STORAGE) || "[]"
    );

    if (!Array.isArray(events)) {
      events = [];
    }
  } catch (error) {
    events = [];
  }

  events.unshift({
    id: Date.now().toString(),
    type: "Failed login",
    details: "Incorrect login credentials entered.",
    timestamp: new Date().toISOString()
  });

  try {
    localStorage.setItem(
      SECURITY_STORAGE,
      JSON.stringify(events.slice(0, 100))
    );
  } catch (error) {
    console.error("Could not save security event:", error);
  }
}

// Show or hide password
if (togglePassword && password) {
  togglePassword.addEventListener("click", function() {
    const showing = password.type === "password";

    password.type = showing ? "text" : "password";
    togglePassword.textContent = showing ? "Hide" : "Show";
  });
}

// Handle login submission
if (loginForm && username && password) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const enteredUsername = username.value.trim();
    const enteredPassword = password.value;

    if (
      enteredUsername === ADMIN_USERNAME &&
      enteredPassword === ADMIN_PASSWORD
    ) {
      sessionStorage.setItem(
        "albrightLoggedIn",
        "true"
      );

      showLoginMessage(
        "Login successful! Opening dashboard...",
        "#32d6a0"
      );

      setTimeout(function() {
        window.location.href = "dashboard.html";
      }, 700);

    } else {
      recordFailedLogin();

      showLoginMessage(
        "Incorrect username or password.",
        "#ff647c"
      );

      password.value = "";
      password.focus();
    }
  });
}
