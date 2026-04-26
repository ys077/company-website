// Navbar Dropdown Functionality
document.addEventListener("DOMContentLoaded", function () {
  const dropdowns = document.querySelectorAll(".navbar-item.dropdown");
  const navbarMenu = document.querySelector(".navbar-menu");

  // Handle dropdown toggle on desktop
  if (window.innerWidth > 768) {
    dropdowns.forEach((dropdown) => {
      const toggle = dropdown.querySelector(".dropdown-toggle");

      dropdown.addEventListener("mouseenter", function () {
        this.classList.add("active");
      });

      dropdown.addEventListener("mouseleave", function () {
        this.classList.remove("active");
      });

      // Handle click for mobile
      toggle.addEventListener("click", function (e) {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          dropdown.classList.toggle("active");
        }
      });
    });
  } else {
    // Mobile: Handle click to toggle dropdown
    dropdowns.forEach((dropdown) => {
      const toggle = dropdown.querySelector(".dropdown-toggle");

      toggle.addEventListener("click", function (e) {
        e.preventDefault();
        // Close other dropdowns
        dropdowns.forEach((d) => {
          if (d !== dropdown) {
            d.classList.remove("active");
          }
        });
        dropdown.classList.toggle("active");
      });
    });
  }

  // Close dropdowns when clicking on dropdown items
  const dropdownItems = document.querySelectorAll(".dropdown-item");
  dropdownItems.forEach((item) => {
    item.addEventListener("click", function () {
      dropdowns.forEach((dropdown) => {
        dropdown.classList.remove("active");
      });
    });
  });

  // Handle window resize
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
      dropdowns.forEach((dropdown) => {
        dropdown.classList.remove("active");
      });
    }
  });
});
