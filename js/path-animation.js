/**
 * SVG Path Drawing Animation
 * Scroll-synced and automatic path drawing with stagger effects
 */

(function () {
    'use strict';

    // Easing functions
    const easings = {
        linear: t => t,
        inOut: (t, power = 2) => t < 0.5 ? Math.pow(2 * t, power) / 2 : 1 - Math.pow(2 * (1 - t), power) / 2,
        'inOut(3)': t => easings.inOut(t, 3),
        out: (t, power = 2) => 1 - Math.pow(1 - t, power),
        in: (t, power = 2) => Math.pow(t, power)
    };

    /**
     * Create a drawable from SVG path(s)
     * @param {string} selector - CSS selector for path elements
     * @returns {Array} Array of path info objects
     */
    function createDrawable(selector) {
        const paths = document.querySelectorAll(selector);
        return Array.from(paths).map(path => {
            const length = path.getTotalLength();
            // Set initial state
            path.style.strokeDasharray = length;
            path.style.strokeDashoffset = length;
            return { element: path, length };
        });
    }

    /**
     * Stagger function for delayed animations
     * @param {number} delay - Base delay between elements
     * @param {Object} options - Options like from, direction
     * @returns {Function} Function that returns delay for each index
     */
    function stagger(delay, options = {}) {
        const { from = 0, direction = 1 } = options;
        return (index, total) => {
            const i = direction > 0 ? index - from : (total - 1 - index) - from;
            return Math.abs(i) * delay;
        };
    }

    /**
     * Scroll observer for sync animations
     * @param {Object} options - Configuration
     * @returns {Object} Observer controller
     */
    function onScroll(options = {}) {
        const { sync = false, start = 0, end = 1, target = null } = options;
        return { type: 'scroll', sync, start, end, target };
    }

    /**
     * Parse draw values like ['0 0', '0 1', '1 1']
     * These represent [start, end] dash positions
     * '0 0' = hidden, '0 1' = drawing in, '1 1' = fully shown
     */
    function parseDraw(value) {
        const [start, end] = value.split(' ').map(Number);
        return { start, end };
    }

    /**
     * Main animate function
     * @param {Array} drawables - Array of path info from createDrawable
     * @param {Object} options - Animation options
     */
    function animate(drawables, options = {}) {
        const {
            draw = ['0 0', '0 1', '1 1'],
            delay = 0,
            duration = 1000,
            ease = 'inOut(3)',
            autoplay = null,
            loop = false
        } = options;

        // Parse draw keyframes
        const keyframes = draw.map(parseDraw);
        const totalPaths = drawables.length;

        // Get easing function
        const easeFn = typeof ease === 'function' ? ease : easings[ease] || easings.linear;

        // Calculate delay for each path
        function getDelay(index) {
            if (typeof delay === 'function') return delay(index, totalPaths);
            return delay * index;
        }

        // Interpolate between keyframes based on progress
        function interpolateKeyframes(progress) {
            const numKeyframes = keyframes.length;
            const segmentDuration = 1 / (numKeyframes - 1);

            for (let i = 0; i < numKeyframes - 1; i++) {
                const segmentStart = i * segmentDuration;
                const segmentEnd = (i + 1) * segmentDuration;

                if (progress >= segmentStart && progress <= segmentEnd) {
                    const segmentProgress = (progress - segmentStart) / segmentDuration;
                    const from = keyframes[i];
                    const to = keyframes[i + 1];
                    return {
                        start: from.start + (to.start - from.start) * segmentProgress,
                        end: from.end + (to.end - from.end) * segmentProgress
                    };
                }
            }
            return keyframes[keyframes.length - 1];
        }

        // Apply draw to path
        function setDraw(path, startPercent, endPercent) {
            const start = startPercent * path.length;
            const end = endPercent * path.length;
            const visibleLength = end - start;

            path.element.style.strokeDasharray = `${visibleLength} ${path.length}`;
            path.element.style.strokeDashoffset = -start;
        }

        // Update all paths with given progress (0 to 1)
        function updateProgress(progress) {
            drawables.forEach((path, index) => {
                const pathDelay = getDelay(index) / 1000; // Convert to seconds for calculation
                const delayProgress = 0.3; // Portion of animation for delay
                const adjustedProgress = Math.max(0, Math.min(1,
                    (progress - (pathDelay / duration * 1000) * delayProgress) / (1 - delayProgress)
                ));

                const easedProgress = easeFn(adjustedProgress);
                const { start, end } = interpolateKeyframes(easedProgress);
                setDraw(path, start, end);
            });
        }

        // Scroll-synced animation
        if (autoplay && autoplay.type === 'scroll' && autoplay.sync) {
            const targetElement = autoplay.target || drawables[0]?.element?.closest('section') || document.documentElement;

            // Use Intersection Observer + scroll listener
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        window.addEventListener('scroll', handleScroll);
                    } else {
                        window.removeEventListener('scroll', handleScroll);
                        // Reset when out of view
                        updateProgress(0);
                    }
                });
            }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });

            function handleScroll() {
                const rect = targetElement.getBoundingClientRect();
                const viewHeight = window.innerHeight;

                // Calculate scroll progress within the element
                const elementTop = rect.top;
                const elementHeight = rect.height;
                const scrollStart = viewHeight * (1 - autoplay.start);
                const scrollEnd = -elementHeight * autoplay.end;

                const progress = (scrollStart - elementTop) / (scrollStart - scrollEnd);
                updateProgress(Math.max(0, Math.min(1, progress)));
            }

            if (targetElement && targetElement !== document.documentElement) {
                observer.observe(targetElement);
            } else {
                // For document-level, just use scroll
                window.addEventListener('scroll', handleScroll);
                handleScroll();
            }

            return {
                destroy: () => {
                    observer.disconnect();
                    window.removeEventListener('scroll', handleScroll);
                }
            };
        }

        // Regular animation (not scroll-synced)
        if (autoplay && !autoplay.sync) {
            let startTime = null;
            let animationId = null;

            function frame(timestamp) {
                if (!startTime) startTime = timestamp;
                const elapsed = timestamp - startTime;
                const progress = Math.min(elapsed / duration, 1);

                updateProgress(progress);

                if (progress < 1) {
                    animationId = requestAnimationFrame(frame);
                } else if (loop) {
                    startTime = null;
                    animationId = requestAnimationFrame(frame);
                }
            }

            animationId = requestAnimationFrame(frame);

            return {
                destroy: () => {
                    if (animationId) cancelAnimationFrame(animationId);
                }
            };
        }

        // Return manual control
        return {
            update: updateProgress,
            destroy: () => { }
        };
    }

    // Expose functions globally
    window.SVGPathAnimation = {
        createDrawable,
        animate,
        stagger,
        onScroll
    };

    // Auto-initialize on elements with data attributes
    function init() {
        document.querySelectorAll('[data-svg-draw]').forEach(container => {
            const pathSelector = container.dataset.svgDraw || 'path';
            const paths = container.querySelectorAll(pathSelector);
            if (paths.length === 0) return;

            const drawables = SVGPathAnimation.createDrawable(`#${container.id} ${pathSelector}`);

            SVGPathAnimation.animate(drawables, {
                draw: ['0 0', '0 1', '1 1'],
                delay: stagger(100),
                duration: 2000,
                ease: 'inOut(3)',
                autoplay: onScroll({ sync: true, start: 0.2, end: 0.8 })
            });
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
