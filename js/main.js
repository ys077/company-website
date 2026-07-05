/**
 * Main JavaScript - IT Services Website
 * Minimal JS for scroll animations and navigation
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initMobileNav();
  initSmoothScroll();
});

// Hero Path Animation
function initHeroPathAnimation() {
  if (typeof SVGPathAnimation !== 'undefined') {
    const { animate, createDrawable, stagger, onScroll } = SVGPathAnimation;

    if (document.querySelector('.hero-path')) {
      animate(createDrawable('.hero-path'), {
        draw: ['0 0', '0 1', '1 1'],
        delay: stagger(40),
        ease: 'inOut(3)',
        autoplay: onScroll({ sync: true }),
      });
    }
  }
}

// Intersection Observer for scroll-triggered animations
function initScrollAnimations() {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Optionally unobserve after animation
        // observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all elements with animation classes
  const animatedElements = document.querySelectorAll(
    '.animate-on-scroll, .animate-fade, .animate-scale, .animate-left, .animate-right'
  );

  animatedElements.forEach(el => observer.observe(el));
}

// Mobile navigation toggle
function initMobileNav() { // Mobile Navigation
  const navbarToggle = document.querySelector('.navbar-toggle');
  const navbarMenu = document.querySelector('.navbar-menu');

  if (navbarToggle && navbarMenu) {
    navbarToggle.addEventListener('click', () => {
      navbarToggle.classList.toggle('active');
      navbarMenu.classList.toggle('active');
      const expanded = navbarToggle.getAttribute('aria-expanded') === 'true' || false;
      navbarToggle.setAttribute('aria-expanded', !expanded);
      // Prevent body scroll when menu is open
      document.body.style.overflow = navbarMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Handle dropdown toggles on mobile
    navbarMenu.querySelectorAll('.dropdown-toggle').forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault(); // Prevent default link behavior if it's an <a>
        const parentItem = toggle.closest('.navbar-item');
        if (parentItem) {
          parentItem.classList.toggle('active');
        }
      });
    });

    // Close mobile menu when clicking on a regular link or dropdown item
    navbarMenu.querySelectorAll('.navbar-link:not(.dropdown-toggle), .dropdown-item').forEach(link => {
      link.addEventListener('click', () => {
        navbarToggle.classList.remove('active');
        navbarMenu.classList.remove('active');
        navbarToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        
        // Also close any open dropdowns
        document.querySelectorAll('.navbar-item.active').forEach(item => {
          item.classList.remove('active');
        });
      });
    });
  }
}

// Smooth scroll for anchor links
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// Navbar scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const currentScroll = window.pageYOffset;

  if (currentScroll > 100) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  lastScroll = currentScroll;
});
