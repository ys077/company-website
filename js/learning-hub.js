// Learning Hub Tab Functionality
document.addEventListener("DOMContentLoaded", function () {
  const tabButtons = document.querySelectorAll(".learning-tab-button");
  const tabContents = document.querySelectorAll(".learning-tab-content");

  function activateTab(tabName) {
    if (!tabName) return;
    const selectedContent = document.getElementById(tabName);
    const selectedButton = document.querySelector(`.learning-tab-button[data-tab="${tabName}"]`);
    
    if (!selectedContent || !selectedButton) return;

    // Remove active class from all buttons and contents
    tabButtons.forEach((btn) => btn.classList.remove("active"));
    tabContents.forEach((content) => content.classList.remove("active"));

    // Add active class to clicked button and corresponding content
    selectedButton.classList.add("active");
    selectedContent.classList.add("active");
    
    // Smooth scroll to the tab content
    setTimeout(() => {
      selectedContent.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  tabButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      const tabName = this.getAttribute("data-tab");
      history.pushState(null, null, `#${tabName}`);
      activateTab(tabName);
    });
  });

  function handleHash() {
    const hash = window.location.hash.substring(1);
    if (hash) {
      activateTab(hash);
    }
  }

  window.addEventListener("hashchange", handleHash);
  
  // Handle hash on initial load
  handleHash();
});
