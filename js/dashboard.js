// ============================================
// ALBRIGHT DIGITAL - REAL DASHBOARD JS
// Tracks taps, draws graphs, announcements,
// security log, visitors, websites
// ============================================

document.addEventListener("DOMContentLoaded", () => {

  // ---------- HELPERS ----------
  const $ = (id) => document.getElementById(id);
  const getLS = (key, def = []) => {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)); }
    catch { return def; }
  };
  const setLS = (key, val) => localStorage.setItem(key, JSON.stringify(val));
  const nowStr = () => new Date().toLocaleString();

  // ---------- DATE ----------
  if ($("currentDate")) $("currentDate").textContent = nowStr();

  // ---------- SIDEBAR / SECTIONS ----------
  const navLinks = document.querySelectorAll(".sidebar-nav .nav-link");
  const sections = document.querySelectorAll(".dashboard-section");
  const pageTitle = $("pageTitle");

  function showSection(name) {
    sections.forEach(s => s.classList.toggle("active", s.id === name));
    navLinks.forEach(l => l.classList.toggle("active", l.dataset.section === name));
    if (pageTitle) {
      const map = {
        overview: "Overview", pages: "My Pages", visitors: "Visitors",
        analytics: "Analytics / Graphs", announcements: "Write Announcement",
        security: "Security Log", contacts: "Contact Center", websites: "My Websites",
        notifications: "Notifications", knowledge: "Knowledge Center"
      };
      pageTitle.textContent = map[name] || "Overview";
    }
    if (name === "analytics") { drawAllCharts(); }
    if (name === "overview") { drawAllCharts(); }
  }

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showSection(link.dataset.section);
    });
  });

  // Quick action buttons
  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", () => showSection(btn.dataset.go));
  });

  // Mobile sidebar toggle
  const menuToggle = $("menuToggle");
  const sidebar = $("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
  }

  // Logout - just go to home
  const logoutBtn = $("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => {
    window.location.href = "/albright-digital/frontend/pages/index.html";
  });

  // Notification button -> visitors
  const notifBtn = $("notificationButton");
  if (notifBtn) notifBtn.addEventListener("click", () => showSection("visitors"));

  // ---------- DATA KEYS ----------
  // visits: [{page, time, device, date}]
  // announcements: [{id,title,category,priority,message,date}]
  // security: [{id,type,severity,details,time}]
  // websites: [{id,name,url}]
  // contacts: [{id,name,phone,email,subject,message,time}]

  // ---------- STATS + PAGE TAPS ----------
  const PAGE_NAMES = ["index", "about", "services", "projects", "messages", "contact", "dashboard"];

  function getVisits() { return getLS("albright_visits", []); }

  function countFor(page) {
    return getVisits().filter(v => v.page === page).length;
  }

  function lastFor(page) {
    const list = getVisits().filter(v => v.page === page);
    return list.length ? list[list.length - 1].time : "--";
  }

  function renderStats() {
    const visits = getVisits();
    const today = new Date().toDateString();
    const todayCount = visits.filter(v => {
      try { return new Date(v.time).toDateString() === today; } catch { return false; }
    }).length;

    if ($("totalVisits")) $("totalVisits").textContent = visits.length;
    if ($("todayVisits")) $("todayVisits").textContent = todayCount;
    if ($("visitorBadge")) $("visitorBadge").textContent = visits.length;
    if ($("topNotificationCount")) $("topNotificationCount").textContent = visits.length;

    const announcements = getLS("albright_announcements", []);
    if ($("totalAnnouncements")) $("totalAnnouncements").textContent = announcements.length;

    const security = getLS("albright_security", []);
    const wrong = security.filter(s => (s.type || "").toLowerCase().includes("wrong")).length;
    if ($("wrongPassCount")) $("wrongPassCount").textContent = wrong || security.length;
    if ($("activeIncidents")) $("activeIncidents").textContent = security.length;

    // Page taps table
    PAGE_NAMES.forEach(p => {
      const el = $("tap-" + p);
      if (el) el.textContent = countFor(p);
      const lastEl = $("last-" + p);
      if (lastEl) lastEl.textContent = lastFor(p);
    });

    // Most tapped
    let most = "index", max = -1;
    PAGE_NAMES.forEach(p => { if (countFor(p) > max) { max = countFor(p); most = p; } });
    if ($("mostTapped")) $("mostTapped").textContent = max > 0 ? most.toUpperCase() + " - " + max + " taps" : "No taps yet";
  }

  // ---------- GRAPHS - CANVAS, NO LIBRARY NEEDED ----------
  function drawBarChart(canvasId) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = ["Home", "About", "Services", "Projects", "Messages", "Contact", "Dashboard"];
    const values = PAGE_NAMES.map(p => countFor(p));
    const max = Math.max(...values, 1);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0e1628";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const barW = 55, gap = 25, startX = 30, baseY = 180;
    labels.forEach((label, i) => {
      const h = (values[i] / max) * 140;
      const x = startX + i * (barW + gap);
      // bar
      const grad = ctx.createLinearGradient(0, baseY - h, 0, baseY);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(1, "#2563eb");
      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY - h, barW, h);
      // value on top
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(values[i], x + barW / 2, baseY - h - 8);
      // label
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px Arial";
      ctx.fillText(label, x + barW / 2, baseY + 16);
    });
    // axis
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath(); ctx.moveTo(15, baseY); ctx.lineTo(canvas.width - 10, baseY); ctx.stroke();
  }

  function drawLineChart(canvasId) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const visits = getVisits();
    // last 7 days counts
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const ds = d.toDateString();
      const count = visits.filter(v => {
        try { return new Date(v.time).toDateString() === ds; } catch { return false; }
      }).length;
      days.push({ label: d.toLocaleDateString("en", { weekday: "short" }), count });
    }
    const max = Math.max(...days.map(d => d.count), 1);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0e1628";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const startX = 40, endX = canvas.width - 20, baseY = 180, topY = 20;
    // grid
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    for (let y = baseY; y >= topY; y -= 40) {
      ctx.beginPath(); ctx.moveTo(startX, y); ctx.lineTo(endX, y); ctx.stroke();
    }
    // line
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    days.forEach((d, i) => {
      const x = startX + i * ((endX - startX) / 6);
      const y = baseY - (d.count / max) * 140;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    // dots + labels
    days.forEach((d, i) => {
      const x = startX + i * ((endX - startX) / 6);
      const y = baseY - (d.count / max) * 140;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px Arial"; ctx.textAlign = "center";
      ctx.fillText(d.count, x, y - 12);
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px Arial";
      ctx.fillText(d.label, x, baseY + 18);
    });
    ctx.lineWidth = 1;
  }

  function drawAllCharts() {
    drawBarChart("barChart");
    drawLineChart("lineChart");
    drawBarChart("barChart2");
    drawLineChart("lineChart2");
  }

  // ---------- VISITORS - SILENT PANEL ----------
  function renderVisitors() {
    const list = $("visitorList");
    if (!list) return;
    const visits = getVisits().slice().reverse();
    if (!visits.length) {
      list.innerHTML = '<p class="empty-message">No visitors yet. When someone opens your site, they will appear here.</p>';
      return;
    }
    list.innerHTML = visits.slice(0, 100).map(v => `
      <div class="record-item" style="border:1px solid rgba(255,255,255,0.1);padding:12px;border-radius:12px;margin-bottom:10px;background:rgba(255,255,255,0.04);">
        <strong style="color:#fff;">👁 ${v.page ? v.page.toUpperCase() : "HOME"} tapped</strong>
        <p style="color:#94a3b8;font-size:13px;margin:4px 0;">🕒 ${v.time || "--"} &nbsp;|&nbsp; 📱 ${v.device || "Unknown device"}</p>
        <small style="color:#64748b;">${v.pageUrl || ""}</small>
      </div>
    `).join("");
  }

  const refreshVisitors = $("refreshVisitors");
  if (refreshVisitors) refreshVisitors.addEventListener("click", () => { renderStats(); renderVisitors(); drawAllCharts(); });
  const clearVisitors = $("clearVisitors");
  if (clearVisitors) clearVisitors.addEventListener("click", () => {
    if (confirm("Clear all visitor log?")) { setLS("albright_visits", []); renderStats(); renderVisitors(); drawAllCharts(); }
  });

  // ---------- ANNOUNCEMENTS - ADMIN WRITES, PEOPLE READ ----------
  function renderAnnouncements() {
    const list = $("announcementList");
    if (!list) return;
    const items = getLS("albright_announcements", []);
    if (!items.length) {
      list.innerHTML = '<p class="empty-message">No announcements yet. Write your first one above.</p>';
      return;
    }
    list.innerHTML = items.map(a => `
      <div class="record-item" style="border:1px solid rgba(255,255,255,0.1);padding:14px;border-radius:12px;margin-bottom:10px;background:rgba(255,255,255,0.04);">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;"><strong style="color:#fff;">${a.title}</strong><span style="font-size:12px;color:#38bdf8;">${a.category} • ${a.priority}</span></div>
        <p style="color:#cbd5e1;font-size:14px;margin:8px 0;">${a.message}</p>
        <small style="color:#94a3b8;">📅 ${a.date}</small>
        <div style="margin-top:10px;display:flex;gap:8px;">
          <button type="button" class="secondary-button" data-edit-ann="${a.id}">Edit</button>
          <button type="button" class="danger-button" data-del-ann="${a.id}">Delete</button>
        </div>
      </div>
    `).join("");

    // delete
    list.querySelectorAll("[data-del-ann]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.delAnn);
        setLS("albright_announcements", getLS("albright_announcements", []).filter(x => x.id !== id));
        renderAnnouncements(); renderStats();
      });
    });
    // edit - load back into form
    list.querySelectorAll("[data-edit-ann]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.editAnn);
        const item = getLS("albright_announcements", []).find(x => x.id === id);
        if (!item) return;
        $("announcementId").value = item.id;
        $("announcementTitle").value = item.title;
        $("announcementCategory").value = item.category;
        $("announcementPriority").value = item.priority;
        $("announcementMessage").value = item.message;
        const cancel = $("cancelAnnouncementEdit");
        if (cancel) cancel.hidden = false;
        showSection("announcements");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  const annForm = $("announcementForm");
  if (annForm) {
    annForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = $("announcementId").value;
      const title = $("announcementTitle").value.trim();
      const category = $("announcementCategory").value;
      const priority = $("announcementPriority").value;
      const message = $("announcementMessage").value.trim();
      if (!title || !message) return;

      let items = getLS("albright_announcements", []);
      if (idVal) {
        items = items.map(x => x.id == idVal ? { ...x, title, category, priority, message, date: nowStr() } : x);
      } else {
        items.unshift({ id: Date.now(), title, category, priority, message, date: nowStr() });
      }
      setLS("albright_announcements", items);
      // also notify
      const notifs = getLS("albright_notifications", []);
      notifs.unshift({ id: Date.now(), text: "New announcement: " + title, time: nowStr(), read: false });
      setLS("albright_notifications", notifs);

      annForm.reset();
      $("announcementId").value = "";
      const cancel = $("cancelAnnouncementEdit");
      if (cancel) cancel.hidden = true;

      renderAnnouncements(); renderStats(); renderNotifications();
      alert("✅ Published! It will now show on Messages page for people to read.");
    });
  }
  const cancelEdit = $("cancelAnnouncementEdit");
  if (cancelEdit) cancelEdit.addEventListener("click", () => {
    annForm.reset(); $("announcementId").value = ""; cancelEdit.hidden = true;
  });

  // ---------- SECURITY LOG ----------
  function renderSecurity() {
    const list = $("securityList");
    if (!list) return;
    const items = getLS("albright_security", []);
    if (!items.length) {
      list.innerHTML = '<p class="empty-message">No security events. When someone enters wrong password, it will show here with time.</p>';
      return;
    }
    list.innerHTML = items.slice().reverse().map(s => `
      <div class="record-item" style="border:1px solid rgba(239,68,68,0.3);padding:12px;border-radius:12px;margin-bottom:10px;background:rgba(239,68,68,0.06);">
        <strong style="color:#f87171;">⚠️ ${s.type} - ${s.severity}</strong>
        <p style="color:#e2e8f0;font-size:14px;margin:6px 0;">${s.details}</p>
        <small style="color:#94a3b8;">🕒 ${s.time}</small>
        <div style="margin-top:8px;"><button type="button" class="danger-button" data-del-sec="${s.id}">Delete</button></div>
      </div>
    `).join("");
    list.querySelectorAll("[data-del-sec]").forEach(btn => {
      btn.addEventListener("click", () => {
        setLS("albright_security", getLS("albright_security", []).filter(x => x.id != btn.dataset.delSec));
        renderSecurity(); renderStats();
      });
    });
  }

  const secForm = $("securityForm");
  if (secForm) {
    secForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const items = getLS("albright_security", []);
      items.push({
        id: Date.now(),
        type: $("securityType").value,
        severity: $("securitySeverity").value,
        details: $("securityDetails").value.trim(),
        time: nowStr()
      });
      setLS("albright_security", items);
      secForm.reset();
      renderSecurity(); renderStats();
      alert("Security event saved.");
    });
  }
  const clearSec = $("clearSecurity");
  if (clearSec) clearSec.addEventListener("click", () => {
    if (confirm("Clear security log?")) { setLS("albright_security", []); renderSecurity(); renderStats(); }
  });

  // Helper - other pages can log wrong password: window.logWrongPassword("Login page")
  window.logWrongPassword = function (where = "Login") {
    const items = getLS("albright_security", []);
    items.push({ id: Date.now(), type: "Wrong Password", severity: "High", details: "Someone entered wrong password at " + where, time: nowStr() });
    setLS("albright_security", items);
    renderSecurity(); renderStats();
  };

  // ---------- WEBSITES ----------
  function renderWebsites() {
    const list = $("websiteList");
    if (!list) return;
    const items = getLS("albright_websites", []);
    if (!items.length) { list.innerHTML = '<div class="empty-message">No websites yet.</div>'; return; }
    list.innerHTML = items.map(w => `
      <div class="record-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px;border:1px solid rgba(255,255,255,0.1);border-radius:12px;margin-bottom:10px;">
        <div><strong style="color:#fff;">${w.name}</strong><br><a href="${w.url}" target="_blank" rel="noopener" style="color:#38bdf8;font-size:13px;">${w.url}</a></div>
        <button type="button" class="danger-button" data-del-web="${w.id}">Delete</button>
      </div>
    `).join("");
    list.querySelectorAll("[data-del-web]").forEach(b => b.addEventListener("click", () => {
      setLS("albright_websites", getLS("albright_websites", []).filter(x => x.id != b.dataset.delWeb));
      renderWebsites();
    }));
  }
  const webForm = $("websiteForm");
  if (webForm) {
    webForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const items = getLS("albright_websites", []);
      items.push({ id: Date.now(), name: $("websiteName").value.trim(), url: $("websiteUrl").value.trim() });
      setLS("albright_websites", items);
      webForm.reset(); renderWebsites();
    });
  }
  const checkAll = $("checkAllWebsites");
  if (checkAll) checkAll.addEventListener("click", () => alert("Checking websites... Open each link to verify. Browser checks are limited."));

  // ---------- CONTACTS ----------
  function renderContacts() {
    const list = $("contactList");
    if (!list) return;
    const items = getLS("albright_contacts", []);
    if (!items.length) { list.innerHTML = '<p class="empty-message">No contact messages yet.</p>'; return; }
    list.innerHTML = items.slice().reverse().map(c => `
      <div class="record-item" style="padding:12px;border:1px solid rgba(255,255,255,0.1);border-radius:12px;margin-bottom:10px;">
        <strong style="color:#fff;">${c.name} - ${c.subject || ""}</strong>
        <p style="color:#cbd5e1;font-size:14px;">${c.message}</p>
        <small style="color:#94a3b8;">${c.email || ""} | ${c.phone || ""} | ${c.time}</small>
      </div>
    `).join("");
  }

  // ---------- NOTIFICATIONS ----------
  function renderNotifications() {
    const list = $("notificationList");
    const recent = $("recentNotifications");
    const badge = $("notificationBadge");
    const items = getLS("albright_notifications", []);
    if (badge) badge.textContent = items.filter(x => !x.read).length;
    if (list) {
      list.innerHTML = items.length ? items.map(n => `<div style="padding:12px;border:1px solid rgba(255,255,255,0.1);border-radius:12px;margin-bottom:10px;"><strong style="color:#fff;">${n.text}</strong><br><small style="color:#94a3b8;">${n.time}</small></div>`).join("") : '<div class="empty-message">You have no notifications.</div>';
    }
    if (recent) {
      recent.innerHTML = items.length ? items.slice(0, 5).map(n => `<div style="padding:10px;border-bottom:1px solid rgba(255,255,255,0.08);"><strong>${n.text}</strong><br><small>${n.time}</small></div>`).join("") : '<p class="empty-message">No notifications recorded yet.</p>';
    }
  }
  const markRead = $("markAllRead");
  if (markRead) markRead.addEventListener("click", () => {
    setLS("albright_notifications", getLS("albright_notifications", []).map(x => ({ ...x, read: true })));
    renderNotifications();
  });
  const clearNotif = $("clearNotifications");
  if (clearNotif) clearNotif.addEventListener("click", () => {
    setLS("albright_notifications", []); renderNotifications();
  });

  // ---------- KNOWLEDGE ----------
  const kSearch = $("knowledgeSearch");
  if (kSearch) {
    kSearch.addEventListener("input", () => {
      const q = kSearch.value.toLowerCase();
      document.querySelectorAll(".knowledge-card").forEach(card => {
        const kw = (card.dataset.keywords || "") + " " + card.textContent.toLowerCase();
        card.style.display = kw.includes(q) ? "" : "none";
      });
    });
  }
  const guidanceData = {
    offline: { t: "Website is Offline", c: "Check hosting, domain expiry, and try opening in another browser. If it loads there, clear cache. If not, contact hosting." },
    ssl: { t: "SSL Certificate Problems", c: "HTTPS warning means certificate expired or not installed. Check expiry date, renew via hosting, force HTTPS." },
    dns: { t: "Domain and DNS Issues", c: "DNS changes take up to 24-48 hours. Check A record, nameservers, and domain expiry." },
    performance: { t: "Slow Website", c: "Compress images, remove heavy scripts, use caching. Test speed on mobile." },
    security: { t: "Security Incidents", c: "Change passwords, check logins, record time + what happened in Security Log." },
    backup: { t: "Backups and Recovery", c: "Keep backup of files + database. Test restore before you need it." }
  };
  document.querySelectorAll(".knowledge-open").forEach(btn => {
    btn.addEventListener("click", () => {
      const d = guidanceData[btn.dataset.topic];
      if (!d) return;
      const panel = $("guidancePanel");
      if (panel) panel.hidden = false;
      if ($("guidanceTitle")) $("guidanceTitle").textContent = d.t;
      if ($("guidanceContent")) $("guidanceContent").innerHTML = `<p>${d.c}</p>`;
    });
  });
  const closeGuidance = $("closeGuidance");
  if (closeGuidance) closeGuidance.addEventListener("click", () => { const p = $("guidancePanel"); if (p) p.hidden = true; });

  // ---------- BACK TO TOP ----------
  const backBtn = $("backToTop");
  if (backBtn) {
    window.addEventListener("scroll", () => {
      backBtn.style.display = window.scrollY > 300 ? "block" : "none";
    });
    backBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // ---------- INITIAL RENDER ----------
  renderStats();
  renderVisitors();
  renderAnnouncements();
  renderSecurity();
  renderWebsites();
  renderContacts();
  renderNotifications();
  drawAllCharts();

  // Auto refresh every 5 seconds - so new taps appear live
  setInterval(() => { renderStats(); renderVisitors(); renderNotifications(); }, 5000);
});