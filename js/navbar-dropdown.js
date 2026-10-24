// Navbar dropdown functionality for mouse, keyboard, and touch input.
document.addEventListener("DOMContentLoaded", () => {
  const dropdowns = [...document.querySelectorAll(".navbar-item.dropdown")];
  const isMobile = () => window.innerWidth <= 768;

  const closeDropdown = (dropdown) => {
    dropdown.classList.remove("active");
    dropdown.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
  };

  const closeOthers = (current) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== current) closeDropdown(dropdown);
    });
  };

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector(".dropdown-toggle");
    const items = [...dropdown.querySelectorAll(".dropdown-item")];
    if (!toggle) return;

    const open = () => {
      closeOthers(dropdown);
      dropdown.classList.add("active");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", (event) => {
      if (!isMobile()) return;
      event.preventDefault();
      if (dropdown.classList.contains("active")) closeDropdown(dropdown);
      else open();
    });

    toggle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
        items[0]?.focus();
      } else if (event.key === "Escape") {
        closeDropdown(dropdown);
        toggle.focus();
      }
    });

    items.forEach((item, index) => {
      item.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeDropdown(dropdown);
          toggle.focus();
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          items[(index + 1) % items.length]?.focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          items[(index - 1 + items.length) % items.length]?.focus();
        }
      });
    });

    dropdown.addEventListener("mouseenter", () => {
      if (!isMobile()) open();
    });
    dropdown.addEventListener("mouseleave", () => {
      if (!isMobile()) closeDropdown(dropdown);
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".navbar-item.dropdown")) {
      dropdowns.forEach(closeDropdown);
    }
  });

  window.addEventListener("resize", () => {
    dropdowns.forEach(closeDropdown);
  });
});
