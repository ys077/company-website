/**
 * BASIXERA TECH — Floating WhatsApp Chat Widget
 * Accessible, responsive, click-to-chat integration
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '919342239811'; // Verified BASIXERA TECH WhatsApp contact number

  function ensureWidgetMarkup() {
    let container = document.querySelector('.wa-widget-container');
    if (container) return container;

    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<div class="wa-widget-container" id="whatsapp-widget">' +
      '  <aside class="wa-chat-panel" id="wa-chat-panel" role="dialog" aria-modal="false" aria-labelledby="wa-panel-title">' +
      '    <div class="wa-chat-header">' +
      '      <div class="wa-header-profile">' +
      '        <div class="wa-avatar-container">' +
      '          <img src="images/logo.png" alt="BASIXERA TECH Logo" class="wa-avatar" width="44" height="44" />' +
      '          <span class="wa-status-dot" aria-hidden="true"></span>' +
      '        </div>' +
      '        <div class="wa-header-info">' +
      '          <h3 class="wa-header-name" id="wa-panel-title">' +
      '            BASIXERA TECH' +
      '            <svg class="wa-verified-icon" viewBox="0 0 24 24" aria-label="Verified" role="img">' +
      '              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>' +
      '            </svg>' +
      '          </h3>' +
      '          <span class="wa-header-status">Typically replies within a few hours</span>' +
      '        </div>' +
      '      </div>' +
      '      <button type="button" class="wa-close-btn" id="wa-close-btn" aria-label="Close WhatsApp chat panel">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '          <line x1="18" y1="6" x2="6" y2="18"></line>' +
      '          <line x1="6" y1="6" x2="18" y2="18"></line>' +
      '        </svg>' +
      '      </button>' +
      '    </div>' +
      '    <div class="wa-chat-body">' +
      '      <div class="wa-security-tag" role="note">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
      '          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
      '        </svg>' +
      '        <span>Official WhatsApp Click-to-Chat</span>' +
      '      </div>' +
      '      <div class="wa-message-bubble">' +
      '        <span class="wa-message-author">BASIXERA TECH</span>' +
      '        <p class="wa-message-text">Hi there! 👋 Welcome to BASIXERA TECH. How can we help you?</p>' +
      '        <div class="wa-message-meta">' +
      '          <span class="wa-message-time">Just now</span>' +
      '          <span class="wa-message-status" aria-label="Delivered">' +
      '            <svg viewBox="0 0 16 15" width="16" height="15" fill="none">' +
      '              <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" fill="currentColor"/>' +
      '            </svg>' +
      '          </span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="wa-quick-prompts" aria-label="Suggested topics">' +
      '        <button type="button" class="wa-chip-btn" data-prompt="Web &amp; Cloud Development">Web &amp; Cloud</button>' +
      '        <button type="button" class="wa-chip-btn" data-prompt="Mobile App Solutions">Mobile Apps</button>' +
      '        <button type="button" class="wa-chip-btn" data-prompt="discussing a new project">Discuss Project</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="wa-chat-footer">' +
      '      <form class="wa-input-row" onsubmit="return false;">' +
      '        <input type="text" class="wa-chat-input" id="wa-chat-input" maxlength="500" placeholder="Type your message..." aria-label="Type your message to BASIXERA TECH" autocomplete="off" />' +
      '        <button type="button" class="wa-send-btn" id="wa-send-btn" aria-label="Send message via WhatsApp">' +
      '          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>' +
      '        </button>' +
      '      </form>' +
      '      <span class="wa-footer-caption">You\'ll continue this conversation in WhatsApp</span>' +
      '    </div>' +
      '  </aside>' +
      '  <a href="https://wa.me/919342239811" target="_blank" rel="noopener noreferrer" class="wa-widget-button" id="wa-widget-button" aria-label="Chat with BASIXERA TECH on WhatsApp" aria-haspopup="dialog" aria-expanded="false">' +
      '    <span class="wa-btn-icon" aria-hidden="true">' +
      '      <svg viewBox="0 0 32 32"><path d="M16 2a13.9 13.9 0 0 0-12 20.9L2 30l7.3-1.9A13.9 13.9 0 1 0 16 2zm0 25.5a11.5 11.5 0 0 1-5.9-1.6l-.4-.3-4.4 1.1 1.2-4.3-.3-.5a11.6 11.6 0 1 1 9.8 5.6zm6.4-8.6c-.3-.2-2-.1-2.3-1.1-.3-.2-.6-.3-.8.1s-1 1.2-1.2 1.4c-.2.2-.5.3-.8.1a10.6 10.6 0 0 1-3.1-1.9 11.8 11.8 0 0 1-2.2-2.7c-.2-.3 0-.5.2-.7l.6-.7c.2-.2.3-.4.4-.6.1-.2 0-.4-.1-.6s-.8-2-1.2-2.7c-.3-.7-.6-.6-.9-.6h-.7a1.5 1.5 0 0 0-1.1.5 4.6 4.6 0 0 0-1.4 3.4 8 8 0 0 0 1.7 4.3 18.2 18.2 0 0 0 7 6.2c.9.4 1.7.7 2.3.9 1 .3 1.9.3 2.6.2.8-.1 2.4-1 2.8-1.9.3-1 .3-1.8.2-2-.1-.2-.4-.3-.7-.4z"/></svg>' +
      '    </span>' +
      '    <span class="wa-notification-badge" aria-label="1 new message notification"></span>' +
      '  </a>' +
      '</div>';

    container = wrapper.firstElementChild;
    document.body.appendChild(container);
    return container;
  }

  function initWhatsAppWidget() {
    const container = ensureWidgetMarkup();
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
      const sec = window.BasixeraFormSecurity;
      let text = sec ? sec.sanitizeText(input.value, 500) : input.value.trim();

      // If user clicked send with empty input, provide a friendly default greeting
      if (!text) {
        input.focus();
        input.classList.add('input-shake');
        setTimeout(() => input.classList.remove('input-shake'), 400);
        return;
      }

      if (sec && sec.containsMaliciousMarkup(text)) {
        input.value = '';
        input.placeholder = 'Scripts and HTML tags are not allowed.';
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
