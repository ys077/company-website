/**
 * Main JavaScript - IT Services Website
 * Minimal JS for scroll animations and navigation
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initMobileNav();
  initSmoothScroll();
  initHeroTilt();
});

// Hero 3D Tilt Effect
function initHeroTilt() {
  const heroSection = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');

  if (!heroSection || !heroImage) return;

  heroSection.addEventListener('mousemove', (e) => {
    const { left, top, width, height } = heroSection.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;

    // Calculate rotation (max 15deg)
    const rotateX = (0.5 - y) * 30; // Positive when mouse is top
    const rotateY = (x - 0.5) * 30; // Positive when mouse is right

    heroImage.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
  });

  heroSection.addEventListener('mouseleave', () => {
    heroImage.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
  });
}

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

    // Close mobile menu when clicking on a link
    navbarMenu.querySelectorAll('.navbar-link').forEach(link => {
      link.addEventListener('click', () => {
        navbarToggle.classList.remove('active');
        navbarMenu.classList.remove('active');
        navbarToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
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
