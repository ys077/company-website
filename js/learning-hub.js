// Learning Hub Tab Functionality
document.addEventListener("DOMContentLoaded", function () {
  const tabButtons = document.querySelectorAll(".learning-tab-button");
  const tabContents = document.querySelectorAll(".learning-tab-content");

  tabButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const tabName = this.getAttribute("data-tab");

      // Remove active class from all buttons and contents
      tabButtons.forEach((btn) => btn.classList.remove("active"));
      tabContents.forEach((content) => content.classList.remove("active"));

      // Add active class to clicked button and corresponding content
      this.classList.add("active");
      const selectedContent = document.getElementById(tabName);
      selectedContent.classList.add("active");

      // Smooth scroll to the tab content
      selectedContent.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
});
