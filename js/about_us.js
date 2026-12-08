
"use strict";

// ==========================================
// ALBRIGHT DIGITAL - ABOUT PAGE JAVASCRIPT
// ==========================================


// 1. MOBILE NAVIGATION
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

  // Close menu after clicking a link
  navbar.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navbar.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      menuToggle.textContent = "☰";

    });

  });

  // Close menu when clicking outside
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


// 2. SCROLL REVEAL ANIMATION
const revealElements = document.querySelectorAll(
  ".section, .about-hero, .about-card, .value-card, .service-card"
);

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);

        }

      });

    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach(element => {

    element.classList.add("reveal");

    revealObserver.observe(element);

  });

} else {

  revealElements.forEach(element => {
    element.classList.add("revealed");
  });

}


// 3. CURRENT YEAR
const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// 4. BACK TO TOP BUTTON
const backToTop = document.getElementById("backToTop");

if (backToTop) {

  window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }

  });

  backToTop.addEventListener("click", () => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

}


// 5. IMAGE LOADING FALLBACK
document.querySelectorAll("img").forEach(img => {

  img.addEventListener("error", () => {

    img.classList.add("image-error");
    img.alt = "Image unavailable";

  });

});


// 6. ACTIVE NAVIGATION LINK
const currentPage = window.location.pathname.split("/").pop();

if (navbar) {

  navbar.querySelectorAll("a").forEach(link => {

    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {

      link.classList.add("active");

    } else {

      link.classList.remove("active");

    }

  });

}

console.log("ALBRIGHT DIGITAL About page loaded successfully.");
