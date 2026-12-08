// ============================================
// ALBRIGHT DIGITAL - SILENT TRACKER
// Put this on EVERY page. It tells Dashboard:
// Who tapped, what page, what time, what device
// Visitors DON'T see it. Only admin sees it.
// ============================================
(function() {
  try {
    // 1. What page is this? index, about, services, etc.
    let path = window.location.pathname || "";
    let file = path.split("/").pop() || "index.html";
    let page = file.replace(".html", "").replace(".htm", "") || "index";
    if (page === "" || page === "index") page = "index";
    
    // Don't track dashboard itself as a visitor - optional, but we track it too
    // so you can see dashboard taps. Keep it.
    
    // 2. What device?
    let device = "Desktop";
    let ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) device = "Android Phone";
    else if (/iPhone|iPad|iPod/i.test(ua)) device = "iPhone / iPad";
    else if (/Mobile/i.test(ua)) device = "Mobile Phone";
    else if (/Tablet/i.test(ua)) device = "Tablet";
    
    // 3. Time
    let now = new Date();
    let timeStr = now.toLocaleString();
    
    // 4. Save to same storage Dashboard reads
    let key = "albright_visits";
    let visits = [];
    try { visits = JSON.parse(localStorage.getItem(key) || "[]"); } catch { visits = []; }
    if (!Array.isArray(visits)) visits = [];
    
    visits.push({
      page: page,
      time: timeStr,
      device: device,
      pageUrl: path
    });
    
    // Keep only last 500 visits so it doesn't get too big
    if (visits.length > 500) visits = visits.slice(-500);
    
    localStorage.setItem(key, JSON.stringify(visits));
    
    // 5. Helper for wrong password - use on login pages
    // Call: window.logWrongPassword("Login Page")
    window.logWrongPassword = function(where) {
      try {
        let sec = JSON.parse(localStorage.getItem("albright_security") || "[]");
        sec.push({
          id: Date.now(),
          type: "Wrong Password",
          severity: "High",
          details: "Someone entered wrong password at " + (where || "Login") + " - Device: " + device,
          time: new Date().toLocaleString()
        });
        localStorage.setItem("albright_security", JSON.stringify(sec));
      } catch {}
    };
    
  } catch (e) {
    // Silent - never break your site if tracking fails
  }
})();