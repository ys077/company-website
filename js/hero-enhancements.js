/* ============================================
   HERO ENHANCEMENTS
   - Typewriter cycling text
   - Animated stat counters
   ============================================ */

(function () {
  'use strict';

  /* ---- Typewriter ---- */
  const words = [
    'websites',
    'mobile apps',
    'AI solutions',
    'cloud systems',
    'custom software',
    'ERP platforms'
  ];

  const typewriterEl = document.getElementById('heroTypewriter');
  if (typewriterEl) {
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    const TYPING_SPEED   = 90;
    const DELETING_SPEED  = 50;
    const PAUSE_BEFORE_DELETE = 1800;
    const PAUSE_BEFORE_TYPE   = 400;

    function tick() {
      const currentWord = words[wordIdx];

      if (!isDeleting) {
        // Typing
        charIdx++;
        typewriterEl.textContent = currentWord.substring(0, charIdx);

        if (charIdx === currentWord.length) {
          // Finished typing — pause then start deleting
          isDeleting = true;
          setTimeout(tick, PAUSE_BEFORE_DELETE);
          return;
        }
        setTimeout(tick, TYPING_SPEED);
      } else {
        // Deleting
        charIdx--;
        typewriterEl.textContent = currentWord.substring(0, charIdx);

        if (charIdx === 0) {
          isDeleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(tick, PAUSE_BEFORE_TYPE);
          return;
        }
        setTimeout(tick, DELETING_SPEED);
      }
    }

    // Kick off after the hero entrance animation finishes
    setTimeout(tick, 900);
  }

  /* ---- Animated Stat Counters ---- */
  const statNumbers = document.querySelectorAll('.hero-stat-number[data-count]');

  if (statNumbers.length) {
    const DURATION = 1600; // ms

    function animateCount(el) {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const start  = 0;
      const startTime = performance.now();

      function step(now) {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / DURATION, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        el.textContent = current;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      requestAnimationFrame(step);
    }

    // Use Intersection Observer so counters animate when visible
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(function (el) { observer.observe(el); });
  }

})();
