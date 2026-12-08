
"use strict";

// ==========================================
// ALBRIGHT DIGITAL - SECURITY CENTER
// ==========================================

const SECURITY_STORAGE = "albrightSecurityEvents";
const MAX_SECURITY_EVENTS = 100;

const eventForm = document.getElementById("eventForm");
const eventType = document.getElementById("eventType");
const eventDetails = document.getElementById("eventDetails");
const eventSearch = document.getElementById("eventSearch");
const eventList = document.getElementById("eventList");
const clearEvents = document.getElementById("clearEvents");

// ==========================================
// STORAGE
// ==========================================

function getSecurityEvents() {
  try {
    const events = JSON.parse(
      localStorage.getItem(SECURITY_STORAGE) || "[]"
    );

    if (!Array.isArray(events)) return [];

    return events.filter(event =>
      event &&
      typeof event === "object" &&
      typeof event.type === "string"
    );
  } catch (error) {
    console.error("Security storage error:", error);
    return [];
  }
}

function saveSecurityEvents(events) {
  try {
    localStorage.setItem(
      SECURITY_STORAGE,
      JSON.stringify(events.slice(0, MAX_SECURITY_EVENTS))
    );
    return true;
  } catch (error) {
    console.error("Security save error:", error);
    return false;
  }
}

// ==========================================
// RECORD EVENT
// ==========================================

function recordSecurityEvent(type, details) {
  if (!type || !details) return false;

  const events = getSecurityEvents();

  events.unshift({
    id: Date.now().toString() +
      Math.random().toString(36).slice(2, 7),
    type,
    details,
    timestamp: new Date().toISOString()
  });

  const saved = saveSecurityEvents(events);

  if (saved) displaySecurityEvents();

  return saved;
}

// ==========================================
// DELETE SINGLE EVENT
// ==========================================

function deleteSecurityEvent(id) {
  const events = getSecurityEvents();
  const updated = events.filter(event => event.id !== id);

  if (saveSecurityEvents(updated)) {
    displaySecurityEvents();
  } else {
    alert("Unable to delete this event.");
  }
}

// ==========================================
// DATE FORMATTING
// ==========================================

function formatEventDate(timestamp) {
  const date = new Date(timestamp);

  return isNaN(date.getTime())
    ? "Unknown date"
    : date.toLocaleString();
}

// ==========================================
// STATISTICS
// ==========================================

function updateSecurityStats(events) {
  const total = document.getElementById("totalEvents");
  const failed = document.getElementById("failedLogins");
  const notices = document.getElementById("securityNotices");

  if (total) total.textContent = events.length;

  if (failed) {
    failed.textContent = events.filter(
      event => event.type === "Failed login"
    ).length;
  }

  if (notices) {
    notices.textContent = events.filter(
      event => event.type === "Security notice"
    ).length;
  }
}

// ==========================================
// SEVERITY
// ==========================================

function getSeverity(type) {
  if (
    type === "Suspicious activity" ||
    type === "System warning"
  ) return "HIGH";

  if (type === "Failed login") return "MEDIUM";

  return "LOW";
}

// ==========================================
// SECURITY ALERTS
// ==========================================

function displaySecurityAlerts(events) {
  const container = document.getElementById("securityAlerts");
  if (!container) return;

  const alerts = events.filter(event =>
    [
      "Failed login",
      "Suspicious activity",
      "Security notice",
      "System warning"
    ].includes(event.type)
  ).slice(0, 5);

  container.innerHTML = "";

  if (!alerts.length) {
    const empty = document.createElement("p");
    empty.className = "alert-empty";
    empty.textContent = "No security alerts recorded.";
    container.appendChild(empty);
    return;
  }

  alerts.forEach(event => {
    const item = document.createElement("div");
    item.className = "security-alert-item";

    const severity = getSeverity(event.type);

    const badge = document.createElement("span");
    badge.className =
      "severity-badge " + severity.toLowerCase();
    badge.textContent = severity;

    const title = document.createElement("strong");
    title.textContent = event.type;

    const details = document.createElement("p");
    details.textContent = event.details;

    const time = document.createElement("small");
    time.textContent = formatEventDate(event.timestamp);

    item.append(badge, title, details, time);
    container.appendChild(item);
  });
}

// ==========================================
// SEVEN-DAY SECURITY CHART
// Matches dashboard.html chart structure
// ==========================================

function renderSecurityChart(events) {
  const chart = document.getElementById("securityChart");
  const weeklyTotal = document.getElementById("weeklyEventTotal");
  const weeklyTypes = document.getElementById("weeklyEventTypes");

  if (!chart) return;

  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const count = events.filter(event => {
      const eventDate = new Date(event.timestamp);
      return !isNaN(eventDate.getTime()) &&
        eventDate.toDateString() === date.toDateString();
    }).length;

    days.push({
      label: date.toLocaleDateString("en", {
        weekday: "short"
      }),
      count
    });
  }

  const total = days.reduce(
    (sum, day) => sum + day.count, 0
  );

  const weeklyEvents = events.filter(event => {
    const date = new Date(event.timestamp);
    const start = new Date();

    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    return !isNaN(date.getTime()) && date >= start;
  });

  if (weeklyTotal) weeklyTotal.textContent = total;

  if (weeklyTypes) {
    weeklyTypes.textContent =
      new Set(weeklyEvents.map(event => event.type)).size;
  }

  const maximum = Math.max(
    1,
    ...days.map(day => day.count)
  );

  chart.innerHTML = "";

  days.forEach(day => {
    const column = document.createElement("div");
    column.className = "chart-column";

    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = day.count;

    const track = document.createElement("div");
    track.className = "chart-bar-track";

    const bar = document.createElement("div");
    bar.className = "chart-bar";

    const height = day.count === 0
      ? 3
      : Math.max(8, (day.count / maximum) * 130);

    bar.style.height = height + "px";
    bar.title = day.count + " recorded events";

    const label = document.createElement("span");
    label.textContent = day.label;

    track.appendChild(bar);
    column.append(value, track, label);
    chart.appendChild(column);
  });
}

// ==========================================
// DISPLAY EVENT HISTORY
// ==========================================

function displaySecurityEvents() {
  const events = getSecurityEvents();

  const search = eventSearch
    ? eventSearch.value.toLowerCase().trim()
    : "";

  const filtered = events.filter(event =>
    event.type.toLowerCase().includes(search) ||
    String(event.details || "").toLowerCase().includes(search)
  );

  if (eventList) {
    eventList.innerHTML = "";

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";

      const heading = document.createElement("h3");
      heading.textContent = "No security events";

      const paragraph = document.createElement("p");
      paragraph.textContent =
        "Recorded events will appear here.";

      empty.append(heading, paragraph);
      eventList.appendChild(empty);
    }

    filtered.forEach(event => {
      const card = document.createElement("div");
      card.className = "event-item";

      const heading = document.createElement("strong");
      heading.textContent = event.type;

      const description = document.createElement("p");
      description.textContent = event.details || "";

      const time = document.createElement("small");
      time.textContent = formatEventDate(event.timestamp);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "danger-btn";
      remove.textContent = "Delete";

      remove.addEventListener("click", () => {
        if (confirm("Delete this security event?")) {
          deleteSecurityEvent(event.id);
        }
      });

      card.append(heading, description, time, remove);
      eventList.appendChild(card);
    });
  }

  updateSecurityStats(events);
  displaySecurityAlerts(events);
  renderSecurityChart(events);
}

// ==========================================
// ADD EVENT FORM
// ==========================================

if (eventForm) {
  eventForm.addEventListener("submit", event => {
    event.preventDefault();

    const type = eventType?.value || "";
    const details = eventDetails?.value.trim() || "";

    if (!type || !details) {
      alert("Please select an event type and enter details.");
      return;
    }

    if (recordSecurityEvent(type, details)) {
      eventDetails.value = "";
    } else {
      alert("Unable to save the security event.");
    }
  });
}

// ==========================================
// SEARCH
// ==========================================

if (eventSearch) {
  eventSearch.addEventListener(
    "input",
    displaySecurityEvents
  );
}

// ==========================================
// CLEAR ALL EVENTS
// ==========================================

if (clearEvents) {
  clearEvents.addEventListener("click", () => {
    if (!confirm("Delete all recorded security events?")) {
      return;
    }

    if (saveSecurityEvents([])) {
      displaySecurityEvents();
    } else {
      alert("Unable to clear security events.");
    }
  });
}

// ==========================================
// STORAGE SYNCHRONIZATION
// ==========================================

window.addEventListener("storage", event => {
  if (event.key === SECURITY_STORAGE) {
    displaySecurityEvents();
  }
});

// ==========================================
// INITIALIZE
// ==========================================

displaySecurityEvents();

console.log("ALBRIGHT DIGITAL Security Center loaded.");
