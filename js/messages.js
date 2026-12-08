// MESSAGES PAGE - MATCHES YOUR messages.html IDs
document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("announcementList");
  const searchInput = document.getElementById("announcementSearch");
  const emptyState = document.getElementById("emptyState");
  const countEl = document.getElementById("announcementCount");
  const latestEl = document.getElementById("latestDate");
  const refreshBtn = document.getElementById("refreshBtn");
  const filterBtns = document.querySelectorAll(".filter-btn");
  
  let all = [];
  let currentFilter = "all";
  
  function getAnnouncements() {
    try {
      const data = JSON.parse(localStorage.getItem("albright_announcements") || "[]");
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  }
  
  function badgeClass(cat) {
    if (cat === "security") return "badge security";
    if (cat === "maintenance") return "badge maintenance";
    if (cat === "news") return "badge news";
    if (cat === "services") return "badge services";
    return "badge";
  }
  
  function render() {
    if (!list) return;
    const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    
    let filtered = all.filter(a => {
      const matchFilter = currentFilter === "all" || a.category === currentFilter;
      const matchSearch = !q || ((a.title || "") + " " + (a.message || "")).toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
    
    // Update top stats
    if (countEl) countEl.textContent = all.length;
    if (latestEl) latestEl.textContent = all.length ? all[0].date || "--" : "--";
    
    if (!filtered.length) {
      list.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    
    list.innerHTML = filtered.map(a => `
      <article class="announcement-card">
        <div class="card-top">
          <span class="${badgeClass(a.category)}">${a.category || "general"}${a.priority === "urgent" ? " • URGENT" : a.priority === "important" ? " • IMPORTANT" : ""}</span>
          <span class="date">${a.date || ""}</span>
        </div>
        <h3>${a.title || ""}</h3>
        <p>${a.message || ""}</p>
      </article>
    `).join("");
  }
  
  function load() {
    all = getAnnouncements();
    render();
  }
  
  if (searchInput) searchInput.addEventListener("input", render);
  
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter || "all";
      render();
    });
  });
  
  if (refreshBtn) refreshBtn.addEventListener("click", load);
  
  // Menu toggle for Messages page - tap again to close
  const menuToggle = document.getElementById("menuToggle");
  const navbar = document.getElementById("navbar");
  if (menuToggle && navbar) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("open");
      menuToggle.textContent = isOpen ? "✕" : "☰";
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    navbar.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        navbar.classList.remove("open");
        menuToggle.textContent = "☰";
      });
    });
  }
  
  // Back to top
  const backBtn = document.getElementById("backToTop");
  if (backBtn) {
    window.addEventListener("scroll", () => {
      backBtn.style.display = window.scrollY > 300 ? "block" : "none";
    });
    backBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
  
  // Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  
  load();
  setInterval(load, 3000);
});