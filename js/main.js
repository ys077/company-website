/**
 * Main JavaScript - IT Services Website
 * Minimal JS for scroll animations and navigation
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initMobileNav();
  initSmoothScroll();
  initCookieConsent();
});

function initCookieConsent() {
  const cookieName = 'basixera_cookie_consent';
  const existingChoice = getCookieValue(cookieName);

  if (existingChoice === 'accepted' || existingChoice === 'declined') {
    return;
  }

  const banner = document.createElement('section');
  banner.className = 'cookie-consent';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie preferences');

  const message = document.createElement('p');
  message.className = 'cookie-consent-message';
  message.textContent = 'We use a cookie to remember your choice. Please accept or decline cookies.';

  const policyLink = document.createElement('a');
  policyLink.className = 'cookie-consent-link';
  policyLink.href = 'privacy-policy.html';
  policyLink.textContent = 'Privacy Policy';
  message.append(' ', policyLink);

  const actions = document.createElement('div');
  actions.className = 'cookie-consent-actions';

  const errorMessage = document.createElement('p');
  errorMessage.className = 'cookie-consent-error';
  errorMessage.setAttribute('role', 'alert');
  errorMessage.hidden = true;

  const saveChoice = (choice) => {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${cookieName}=${choice}; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;

    if (getCookieValue(cookieName) !== choice) {
      errorMessage.textContent = 'Your choice could not be saved. Please enable cookies in your browser and try again.';
      errorMessage.hidden = false;
      return;
    }

    banner.remove();
  };

  [
    { label: 'Decline', choice: 'declined', className: 'cookie-consent-button cookie-consent-button-secondary' },
    { label: 'Accept', choice: 'accepted', className: 'cookie-consent-button cookie-consent-button-primary' }
  ].forEach(({ label, choice, className }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', () => saveChoice(choice));
    actions.appendChild(button);
  });

  banner.append(message, errorMessage, actions);
  document.body.appendChild(banner);
}

function getCookieValue(name) {
  const cookie = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? cookie.slice(name.length + 1) : null;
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
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reduced motion: ensure all animatable elements are immediately visible without motion or delay
  if (prefersReducedMotion) {
    const allAnimElements = document.querySelectorAll(
      '.animate-on-scroll, .animate-card, .animate-fade, .animate-scale, .animate-left, .animate-right, .social-reveal-item, .hero-animated, .hero-text-animated, .hero-cta-animated'
    );
    allAnimElements.forEach(el => {
      el.classList.add('visible');
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });
    return;
  }

  // 1. Automatically register section headings and supporting text
  const sectionHeaders = document.querySelectorAll('.section-header, .about-intro, .contact-hero, .services-hero-content');
  sectionHeaders.forEach(header => {
    const label = header.querySelector('.section-label');
    const title = header.querySelector('h1, h2, .section-title');
    const subtitle = header.querySelector('p, .section-subtitle');
    const btn = header.querySelector('.btn, .section-actions');

    if (label && !label.classList.contains('animate-on-scroll')) {
      label.classList.add('animate-on-scroll');
    }
    if (title && !title.classList.contains('animate-on-scroll')) {
      title.classList.add('animate-on-scroll');
    }
    if (subtitle && !subtitle.classList.contains('animate-on-scroll')) {
      subtitle.classList.add('animate-on-scroll');
      subtitle.style.transitionDelay = '120ms';
    }
    if (btn && !btn.classList.contains('animate-on-scroll')) {
      btn.classList.add('animate-on-scroll');
      btn.style.transitionDelay = '200ms';
    }
  });

  // 2. Automatically apply staggered reveals to repeated card containers
  const cardContainerSelectors = [
    '.services-grid',
    '.portfolio-scroll-container',
    '.case-panels-container',
    '.portfolio-extra-grid',
    '.learning-highlights-grid',
    '.team-grid',
    '.team-grid-ceo',
    '.values-grid',
    '.benefits-grid',
    '.metrics-grid',
    '.differentiator-grid',
    '.testimonials-grid',
    '.tech-grid',
    '.workshop-grid',
    '.workshop-grid-single',
    '.course-grid',
    '.internship-grid',
    '.cs-feature-grid',
    '.cs-impact-grid',
    '.certifications-grid',
    '.about-grid',
    '.contact-grid'
  ];

  cardContainerSelectors.forEach(selector => {
    const containers = document.querySelectorAll(selector);
    containers.forEach(container => {
      // Find direct child elements or cards
      const children = Array.from(container.children).filter(child => child.nodeType === 1);
      children.forEach((child, index) => {
        // If not already explicitly marked with an animation class, add animate-card
        if (!child.classList.contains('animate-on-scroll') &&
            !child.classList.contains('animate-card') &&
            !child.classList.contains('animate-fade') &&
            !child.classList.contains('animate-scale')) {
          child.classList.add('animate-card');
        }

        // Apply staggered delay (capped at 500ms so visitors don't wait unnecessarily)
        if (!child.style.transitionDelay && !child.className.includes('delay-')) {
          const stagger = (index % 6) * 100;
          if (stagger > 0) {
            child.style.transitionDelay = `${stagger}ms`;
          }
        }
      });
    });
  });

  // 3. Stagger social media icons (80-100ms interval)
  const socialContainers = document.querySelectorAll('.contact-social-links, .footer-social');
  socialContainers.forEach(container => {
    const icons = container.querySelectorAll('.footer-social-link, .contact-social-link, .social-reveal-item');
    icons.forEach((icon, idx) => {
      if (!icon.classList.contains('social-reveal-item')) {
        icon.classList.add('social-reveal-item');
      }
      if (!icon.style.transitionDelay) {
        icon.style.transitionDelay = `${idx * 90}ms`;
      }
    });
  });

  // 4. Stagger footer columns
  const footerGrid = document.querySelector('.footer-grid');
  if (footerGrid) {
    Array.from(footerGrid.children).forEach((col, idx) => {
      if (!col.classList.contains('animate-on-scroll')) {
        col.classList.add('animate-on-scroll');
        col.style.transitionDelay = `${idx * 100}ms`;
      }
    });
  }

  // 5. Setup Intersection Observer with optimal threshold & margin
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -20px 0px',
    threshold: 0.05
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        const childSocials = entry.target.querySelectorAll('.social-reveal-item');
        childSocials.forEach(s => s.classList.add('visible'));
        obs.unobserve(entry.target); // Reveal once smoothly, no repeated replay glitch
      }
    });
  }, observerOptions);

  // 6. Observe all elements with animation classes
  const animatedElements = document.querySelectorAll(
    '.animate-on-scroll, .animate-card, .animate-fade, .animate-scale, .animate-left, .animate-right, .social-reveal-item'
  );

  animatedElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    // Elements already visible in initial viewport reveal immediately
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTimeout(() => {
        el.classList.add('visible');
      }, 50);
    } else {
      observer.observe(el);
    }
  });
}

// Mobile navigation toggle
function initMobileNav() {
  const navbarToggle = document.querySelector('.navbar-toggle');
  const navbarMenu = document.querySelector('.navbar-menu');

  if (navbarToggle && navbarMenu) {
    navbarToggle.addEventListener('click', () => {
      navbarToggle.classList.toggle('active');
      navbarMenu.classList.toggle('active');
      const expanded = navbarToggle.getAttribute('aria-expanded') === 'true';
      navbarToggle.setAttribute('aria-expanded', !expanded);
      // Prevent body scroll when menu is open
      document.body.style.overflow = navbarMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile menu when clicking on any navigation link or CTA
    navbarMenu.querySelectorAll('.navbar-link, .btn-nav-cta').forEach(link => {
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

// Subtle sticky-header behaviour on scroll (zero layout jump)
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  if (window.pageYOffset > 15) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });
