
"use strict";

// ======================================
// ALBRIGHT DIGITAL - SERVICES JAVASCRIPT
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


// SCROLL REVEAL
const revealElements = document.querySelectorAll(
  ".service-card, .process-card, .intro-section, .services-cta"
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


// IMAGE FALLBACK
document.querySelectorAll("img").forEach(image => {

  image.addEventListener("error", () => {

    image.alt = "Image unavailable";
    image.classList.add("image-error");

  });

});


// ACTIVE NAVIGATION
const currentPage = window.location.pathname.split("/").pop();

if (navbar) {

  navbar.querySelectorAll("a").forEach(link => {

    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }

  });

}

console.log("ALBRIGHT DIGITAL Services page loaded.");
