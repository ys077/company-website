/**
 * Splash Screen Logic
 * Handles the display and removal of the cinematic preloader.
 */

(function () {
    'use strict';

    const SPLASH_DURATION = 5000; // Total duration to show splash (ms)
    const splashElement = document.getElementById('splash-screen');
    const mainContent = document.getElementById('main-content');
    const brandElement = document.querySelector('.splash-brand');

    function splitBrandText() {
        if (!brandElement) return;

        const text = brandElement.textContent;
        brandElement.textContent = '';
        brandElement.style.opacity = '1';
        brandElement.style.transform = 'none';

        [...text].forEach((char, i) => {
            const span = document.createElement('span');
            span.textContent = char;
            span.className = 'splash-letter';
            span.style.animationDelay = `${0.4 + (i * 0.1)}s`;
            brandElement.appendChild(span);
        });
    }

    function hideSplash() {
        if (!splashElement) return;

        splashElement.classList.add('fade-out');

        // Reveal main content slightly before splash fully disappears for a smooth transition
        if (mainContent) {
            mainContent.classList.add('visible');
            mainContent.style.display = 'block';
        }

        // Remove from DOM after fade animation
        setTimeout(() => {
            splashElement.remove();
            document.body.style.overflow = '';
        }, 800);
    }

    function initSplash() {
        // Prepare branding animation
        splitBrandText();

        // Lock background scroll
        document.body.style.overflow = 'hidden';
        if (mainContent) {
            mainContent.style.display = 'none';
        }

        // Hide after duration or when window is fully loaded (whichever is later)
        let isLoaded = false;
        window.addEventListener('load', () => { isLoaded = true; });

        setTimeout(() => {
            const checkLoad = setInterval(() => {
                if (isLoaded || document.readyState === 'complete') {
                    hideSplash();
                    clearInterval(checkLoad);
                }
            }, 100);
        }, SPLASH_DURATION);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSplash);
    } else {
        initSplash();
    }
})();
