/**
 * BASIXERA TECH — Floating WhatsApp Chat Widget
 * Accessible, responsive, click-to-chat integration
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '919342239811'; // Verified BASIXERA TECH WhatsApp contact number

  function initWhatsAppWidget() {
    const container = document.querySelector('.wa-widget-container');
    if (!container) return;

    const toggleBtn = container.querySelector('.wa-widget-button');
    const panel = container.querySelector('.wa-chat-panel');
    const closeBtn = container.querySelector('.wa-close-btn');
    const input = container.querySelector('.wa-chat-input');
    const sendBtn = container.querySelector('.wa-send-btn');
    const form = container.querySelector('.wa-input-row');
    const chips = container.querySelectorAll('.wa-chip-btn');
    const badge = container.querySelector('.wa-notification-badge');
    const timeDisplay = container.querySelector('.wa-message-time');

    // Set current time in message bubble
    if (timeDisplay) {
      try {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } catch (e) {
        // Fallback
        timeDisplay.textContent = 'Just now';
      }
    }

    function openPanel() {
      panel.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (badge) {
        badge.style.display = 'none';
      }
      // Focus input field on larger devices
      if (window.innerWidth > 640 && input) {
        setTimeout(() => input.focus(), 150);
      }
    }

    function closePanel() {
      panel.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function togglePanel(e) {
      if (e) e.preventDefault();
      if (panel.classList.contains('active')) {
        closePanel();
      } else {
        openPanel();
      }
    }

    function sendMessage() {
      if (!input) return;
      let text = input.value.trim();

      // If user clicked send with empty input, provide a friendly default greeting
      if (!text) {
        input.focus();
        input.classList.add('input-shake');
        setTimeout(() => input.classList.remove('input-shake'), 400);
        return;
      }

      const encodedText = encodeURIComponent(text);
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;

      // Open official WhatsApp click-to-chat URL in new window/tab
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      // Clear input and optionally close panel after brief delay
      input.value = '';
      setTimeout(() => {
        closePanel();
      }, 500);
    }

    // Toggle button click
    if (toggleBtn) {
      toggleBtn.addEventListener('click', togglePanel);
    }

    // Close button click
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closePanel();
        if (toggleBtn) toggleBtn.focus();
      });
    }

    // Quick prompt chips
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const promptText = chip.getAttribute('data-prompt') || chip.textContent.trim();
        if (input) {
          input.value = `Hi BASIXERA TECH, I'm interested in ${promptText}.`;
          input.focus();
        }
      });
    });

    // Send on button click
    if (sendBtn) {
      sendBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sendMessage();
      });
    }

    // Send on Enter in text input
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendMessage();
        }
      });
    }

    // Handle form submit if wrapped
    if (form && form.tagName === 'FORM') {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        sendMessage();
      });
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('active')) {
        closePanel();
        if (toggleBtn) toggleBtn.focus();
      }
    });

    // Close when clicking outside widget
    document.addEventListener('click', (e) => {
      if (panel.classList.contains('active')) {
        if (!container.contains(e.target)) {
          closePanel();
        }
      }
    });
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWhatsAppWidget);
  } else {
    initWhatsAppWidget();
  }
})();
