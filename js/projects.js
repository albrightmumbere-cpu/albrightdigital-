
"use strict";

// ======================================
// ALBRIGHT DIGITAL - PROJECTS JAVASCRIPT
// ======================================


// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

if (menuToggle && navbar) {

  menuToggle.addEventListener("click", () => {

    navbar.classList.toggle("active");

    const isOpen = navbar.classList.contains("active");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";

  });

  navbar.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navbar.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      menuToggle.textContent = "☰";

    });

  });

  document.addEventListener("click", event => {

    if (
      !navbar.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {

      navbar.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";

    }

  });

}


// PROJECT FILTERING AND SEARCH
const projectCards = document.querySelectorAll(".project-card");
const filterButtons = document.querySelectorAll(".filter-btn");
const projectSearch = document.getElementById("projectSearch");
const projectCount = document.getElementById("projectCount");
const emptyState = document.getElementById("emptyState");

let activeFilter = "all";

function filterProjects() {

  const searchText = projectSearch.value
    .trim()
    .toLowerCase();

  let visibleCount = 0;

  projectCards.forEach(card => {

    const category = card.dataset.category;

    const searchableText = card.textContent.toLowerCase();

    const matchesCategory =
      activeFilter === "all" || category === activeFilter;

    const matchesSearch =
      searchableText.includes(searchText);

    const shouldShow = matchesCategory && matchesSearch;

    card.hidden = !shouldShow;

    if (shouldShow) {
      visibleCount++;
    }

  });

  projectCount.textContent =
    visibleCount + (visibleCount === 1 ? " project" : " projects");

  emptyState.hidden = visibleCount !== 0;

}


// FILTER BUTTON EVENTS
filterButtons.forEach(button => {

  button.addEventListener("click", () => {

    filterButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    activeFilter = button.dataset.filter;

    filterProjects();

  });

});


// SEARCH EVENT
if (projectSearch) {

  projectSearch.addEventListener("input", filterProjects);

}


// INITIAL FILTER
filterProjects();


// SCROLL ANIMATIONS
const revealElements = document.querySelectorAll(
  ".project-card, .portfolio-intro, .projects-cta"
);

if ("IntersectionObserver" in window) {

  const observer = new IntersectionObserver((entries, observer) => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {

    element.classList.add("reveal");
    observer.observe(element);

  });

} else {

  revealElements.forEach(element => {
    element.classList.add("revealed");
  });

}


// CURRENT YEAR
const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// BACK TO TOP
const backToTop = document.getElementById("backToTop");

if (backToTop) {

  window.addEventListener("scroll", () => {

    backToTop.classList.toggle(
      "show",
      window.scrollY > 400
    );

  });

  backToTop.addEventListener("click", () => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

}


// IMAGE FALLBACK
document.querySelectorAll("img").forEach(img => {

  img.addEventListener("error", () => {

    img.alt = "Project image unavailable";
    img.classList.add("image-error");

  });

});


console.log("ALBRIGHT DIGITAL Projects page loaded.");
