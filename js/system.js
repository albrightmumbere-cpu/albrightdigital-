
"use strict";

// =====================================
// ALBRIGHT DIGITAL SYSTEM MONITOR
// =====================================

// Backend health endpoint
const BACKEND_URL = "http://localhost:3000/api/health";

// Clock update
function updateSystemClock() {
  const clock = document.getElementById("systemClock");

  if (clock) {
    clock.textContent = new Date().toLocaleTimeString();
  }
}

// Internet connection status
function updateInternetStatus() {
  const status = document.getElementById("internetStatus");

  if (!status) return;

  if (navigator.onLine) {
    status.textContent = "Online";
    status.style.color = "#32d6a0";
  } else {
    status.textContent = "Offline";
    status.style.color = "#ff647c";
  }
}

// Browser and device information
function updateSystemInformation() {
  const browser = document.getElementById("browserInfo");
  const os = document.getElementById("osInfo");
  const screen = document.getElementById("screenInfo");
  const platform = document.getElementById("devicePlatform");
  const updated = document.getElementById("systemUpdated");

  const userAgent = navigator.userAgent;

  let browserName = "Unknown browser";

  if (userAgent.includes("Edg/")) {
    browserName = "Microsoft Edge";
  } else if (userAgent.includes("Chrome/")) {
    browserName = "Google Chrome";
  } else if (userAgent.includes("Firefox/")) {
    browserName = "Mozilla Firefox";
  } else if (userAgent.includes("Safari/")) {
    browserName = "Safari";
  }

  let operatingSystem = "Unknown";

  if (/Android/i.test(userAgent)) {
    operatingSystem = "Android";
  } else if (/Windows/i.test(userAgent)) {
    operatingSystem = "Windows";
  } else if (/Mac OS/i.test(userAgent)) {
    operatingSystem = "macOS";
  } else if (/Linux/i.test(userAgent)) {
    operatingSystem = "Linux";
  } else if (/iPhone|iPad/i.test(userAgent)) {
    operatingSystem = "iOS";
  }

  if (browser) {
    browser.textContent = browserName;
  }

  if (os) {
    os.textContent = operatingSystem;
  }

  if (screen) {
    screen.textContent =
      `${window.screen.width} × ${window.screen.height}`;
  }

  if (platform) {
    platform.textContent = operatingSystem;
  }

  if (updated) {
    updated.textContent = new Date().toLocaleString();
  }
}

// Backend connection status
async function checkBackend() {
  const backend = document.getElementById("backendStatus");

  if (!backend) return;

  if (!navigator.onLine) {
    backend.textContent = "Offline";
    backend.style.color = "#ff647c";
    return;
  }

  backend.textContent = "Checking...";
  backend.style.color = "#f5b942";

  try {
    const response = await fetch(BACKEND_URL, {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Backend returned an error.");
    }

    const data = await response.json();

    if (data.status === "online") {
      backend.textContent = "Online";
      backend.style.color = "#32d6a0";
    } else {
      backend.textContent = "Unavailable";
      backend.style.color = "#f5b942";
    }

  } catch (error) {
    backend.textContent = "Not connected";
    backend.style.color = "#ff647c";
  }

  const updated = document.getElementById("systemUpdated");

  if (updated) {
    updated.textContent = new Date().toLocaleString();
  }
}

// Refresh all system information
function refreshSystemMonitor() {
  updateSystemClock();
  updateInternetStatus();
  updateSystemInformation();
}

// Start monitor
refreshSystemMonitor();
checkBackend();

// Automatic clock updates
setInterval(updateSystemClock, 1000);

// Refresh backend status every 30 seconds
setInterval(checkBackend, 30000);

// Monitor internet connection changes
window.addEventListener("online", updateInternetStatus);

window.addEventListener("offline", () => {
  updateInternetStatus();

  const backend = document.getElementById("backendStatus");

  if (backend) {
    backend.textContent = "Offline";
    backend.style.color = "#ff647c";
  }
});

// Refresh information when returning to dashboard
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refreshSystemMonitor();
    checkBackend();
  }
});
