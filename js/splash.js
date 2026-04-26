/**
 * Splash Screen Logic
 * Handles the display and removal of the cinematic preloader.
 * Only shows on the first page load in a session.
 */

(function () {
  "use strict";

  const SPLASH_DURATION = 5000; // Total duration to show splash (ms)
  const splashElement = document.getElementById("splash-screen");
  const mainContent = document.getElementById("main-content");
  const brandElement = document.querySelector(".splash-brand");
  const SPLASH_SHOWN_KEY = "basixera_splash_shown";

  function splitBrandText() {
    if (!brandElement) return;

    const text = brandElement.textContent;
    brandElement.textContent = "";
    brandElement.style.opacity = "1";
    brandElement.style.transform = "none";

    [...text].forEach((char, i) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.className = "splash-letter";
      span.style.animationDelay = `${0.4 + i * 0.1}s`;
      brandElement.appendChild(span);
    });
  }

  function hideSplash() {
    if (!splashElement) return;

    splashElement.classList.add("fade-out");

    // Reveal main content slightly before splash fully disappears for a smooth transition
    if (mainContent) {
      mainContent.classList.add("visible");
      mainContent.style.display = "block";
    }

    // Remove from DOM after fade animation
    setTimeout(() => {
      splashElement.remove();
      document.body.style.overflow = "";
    }, 800);
  }

  function skipSplash() {
    if (!splashElement) return;

    // Hide splash immediately without animation
    splashElement.style.display = "none";

    // Reveal main content immediately
    if (mainContent) {
      mainContent.classList.add("visible");
      mainContent.style.display = "block";
      document.body.style.overflow = "";
    }
  }

  function initSplash() {
    // Check if splash has already been shown in this session
    if (sessionStorage.getItem(SPLASH_SHOWN_KEY)) {
      skipSplash();
      return;
    }

    // Mark splash as shown for this session
    sessionStorage.setItem(SPLASH_SHOWN_KEY, "true");

    // Prepare branding animation
    splitBrandText();

    // Lock background scroll
    document.body.style.overflow = "hidden";
    if (mainContent) {
      mainContent.style.display = "none";
    }

    // Hide after duration or when window is fully loaded (whichever is later)
    let isLoaded = false;
    window.addEventListener("load", () => {
      isLoaded = true;
    });

    setTimeout(() => {
      const checkLoad = setInterval(() => {
        if (isLoaded || document.readyState === "complete") {
          hideSplash();
          clearInterval(checkLoad);
        }
      }, 100);
    }, SPLASH_DURATION);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSplash);
  } else {
    initSplash();
  }
})();
