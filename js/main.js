/* ============================================================
   BazUp Media — main.js
   Navigation, form handler, progressive motion
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────── */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  /* ── Active nav link ─────────────────────────────────── */
  function setActiveNav() {
    // Static hosts may serve the same page with or without the .html suffix.
    const path = (window.location.pathname.split('/').filter(Boolean).pop() || 'index').replace(/\.html$/, '');
    $$('.nav-links a, .mobile-menu > a').forEach(function (a) {
      const href = a.getAttribute('href') || '';
      if (!href || href.includes('#')) return;
      const target = (href === './' || href === '/') ? 'index' : href.replace(/^\.?\//, '').replace(/\.html$/, '');
      if (target === path) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      } else if (/^service-[a-z-]+$/.test(path) && target === 'services') {
        a.classList.add('active');
        a.setAttribute('aria-current', 'location');
      }
    });
  }

  /* ── Nav scroll animations ───────────────────────────── */
  function initNavScroll() {
    var nav = $('.nav');
    if (!nav) return;

    var mobile = window.matchMedia ? window.matchMedia('(max-width: 860px)') : null;
    var lastY      = window.scrollY;
    var ticking    = false;
    var COMPACT_AT = 80;   /* px — shrink threshold */
    var HIDE_AT    = 120;  /* px — must scroll this far before hide kicks in */

    function updateNav() {
      var y     = window.scrollY;
      var delta = y - lastY;

      /* Shadow */
      nav.classList.toggle('scrolled', y > 20);

      /* Compact (shrink height) */
      nav.classList.toggle('compact', y > COMPACT_AT);

      /* Hide / show — only after scrolled past threshold */
      if (mobile && mobile.matches) {
        // A small-screen user must never have to scroll up to reach navigation.
        nav.classList.remove('hidden');
      } else if (y > HIDE_AT) {
        if (delta > 4) {
          /* Scrolling down — hide only if mobile menu is not open */
          var menu = $('.mobile-menu');
          if ((!menu || !menu.classList.contains('open')) && !nav.contains(document.activeElement)) {
            nav.classList.add('hidden');
          }
        } else if (delta < -4) {
          /* Scrolling up — show */
          nav.classList.remove('hidden');
        }
      } else {
        /* Near top — always show */
        nav.classList.remove('hidden');
      }

      lastY   = y;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateNav);
        ticking = true;
      }
    }, { passive: true });

    nav.addEventListener('focusin', function () {
      nav.classList.remove('hidden');
    });

    if (mobile) {
      if (mobile.addEventListener) mobile.addEventListener('change', updateNav);
      else if (mobile.addListener) mobile.addListener(updateNav);
    }
    updateNav();
  }

  /* ── Mobile menu toggle ──────────────────────────────── */
  function initMobileMenu() {
    const toggle = $('.nav-toggle');
    const menu   = $('.mobile-menu');
    const nav    = $('.nav');
    if (!toggle || !menu || !nav || !window.matchMedia) return;

    const mobile = window.matchMedia('(max-width: 860px)');
    const background = $$('main, footer, .wa-float, .nav-logo, .nav-links, .nav-cta');
    let previousOverflow = '';
    let previousRootOverflow = '';
    let backgroundState = [];

    function isOpen() { return menu.classList.contains('open'); }
    function focusable() { return [toggle].concat($$('a[href]', menu)); }

    function openMenu() {
      if (!mobile.matches || isOpen()) return;
      previousOverflow = document.body.style.overflow;
      previousRootOverflow = document.documentElement.style.overflow;
      backgroundState = background.map(function (element) {
        return { element: element, inert: element.inert, ariaHidden: element.getAttribute('aria-hidden') };
      });
      menu.inert = false;
      menu.removeAttribute('aria-hidden');
      menu.classList.add('open');
      toggle.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
      nav.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      menu.scrollTop = 0;
      // Move focus before making background content inaccessible.
      const firstLink = focusable()[1];
      if (firstLink) firstLink.focus({ preventScroll: true });
      backgroundState.forEach(function (item) {
        item.element.inert = true;
        item.element.setAttribute('aria-hidden', 'true');
      });
    }

    function closeMenu(restoreFocus) {
      if (!isOpen()) return;
      backgroundState.forEach(function (item) {
        item.element.inert = item.inert;
        if (item.ariaHidden === null) item.element.removeAttribute('aria-hidden');
        else item.element.setAttribute('aria-hidden', item.ariaHidden);
      });
      backgroundState = [];
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
      if (restoreFocus) {
        if (mobile.matches) toggle.focus({ preventScroll: true });
        else {
          const desktopLink = $('.nav-links a[aria-current="page"]') || $('.nav-links a[aria-current="location"]') || $('.nav-logo');
          if (desktopLink) desktopLink.focus({ preventScroll: true });
        }
      }
      menu.inert = true;
      menu.setAttribute('aria-hidden', 'true');
      menu.classList.remove('open');
    }

    toggle.addEventListener('click', function () {
      if (isOpen()) closeMenu(true);
      else openMenu();
    });

    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(true); });
    });

    document.addEventListener('click', function (e) {
      if (isOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) closeMenu(true);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
      } else if (e.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !items.includes(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !items.includes(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    function onBreakpointChange() {
      if (!mobile.matches) closeMenu(true);
    }
    if (mobile.addEventListener) mobile.addEventListener('change', onBreakpointChange);
    else if (mobile.addListener) mobile.addListener(onBreakpointChange);

    // Restore the normal page when a browser returns via its back/forward cache.
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) closeMenu(true);
    });
    // CSS keeps ordinary wrapped navigation visible until enhancement is ready.
    nav.classList.add('nav-ready');
  }



  /* ── Platform chip multi-select ─────────────────────── */
  function initPlatformChips() {
    var container = document.getElementById('platform-chips');
    var hidden    = document.getElementById('contact-platform');
    if (!container || !hidden) return;

    container.addEventListener('click', function (e) {
      var chip = e.target.closest('.pchip');
      if (!chip) return;

      const selectedNow = !chip.classList.contains('selected');
      const notYet = 'Not yet on social media';
      // "Not yet" and existing platforms describe mutually exclusive states.
      if (selectedNow) {
        $$('.pchip', container).forEach(function (other) {
          if (other !== chip && (chip.dataset.value === notYet || other.dataset.value === notYet)) {
            other.classList.remove('selected');
            other.setAttribute('aria-pressed', 'false');
          }
        });
      }
      chip.classList.toggle('selected', selectedNow);
      chip.setAttribute('aria-pressed', selectedNow ? 'true' : 'false');

      /* Collect all selected values into hidden input */
      var selected = Array.from(container.querySelectorAll('.pchip.selected'))
        .map(function (c) { return c.dataset.value; });

      hidden.value = selected.length ? selected.join(', ') : '';
    });
  }

  /* ── Contact form ────────────────────────────────────── */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    // A service link supplies only a public service identifier, never personal data.
    // Accept a single identifier matching an actual selectable option.
    var serviceField = $('#contact-service', form);
    if (serviceField) {
      var requested = new URLSearchParams(window.location.search || '').getAll('service');
      if (requested.length === 1 && requested[0] &&
          Array.from(serviceField.options).some(function (option) { return option.value === requested[0] && option.value !== 'not-sure'; })) {
        serviceField.value = requested[0];
      }
    }

    // An edited inquiry must be prepared again; never reuse an old handoff.
    var status = document.getElementById('form-status');
    var link = document.getElementById('form-whatsapp-link');
    function invalidateHandoff() {
      if (status) status.classList.remove('show');
      if (link) link.removeAttribute('href');
    }

    // Format checks only: no email delivery or phone ownership verification.
    var validationFields = $$('input[required], input[type="email"], textarea[required]', form);

    function validationMessage(field) {
      var value = field.value.trim();
      if (!value) {
        if (!field.required) return '';
        return {
          name: 'Enter your name.',
          business: 'Enter your business name.',
          phone: 'Enter your WhatsApp or phone number.',
          message: 'Enter a message.'
        }[field.name] || 'Complete this field.';
      }

      if (field.type === 'email') {
        var domain = value.slice(value.lastIndexOf('@') + 1);
        if (field.validity.typeMismatch ||
            !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(domain)) {
          return 'Enter a valid email address, such as name@example.com.';
        }
      }

      if (field.type === 'tel') {
        var digits = value.replace(/\D/g, '');
        var international = value.startsWith('+') || value.startsWith('00');
        if (value.startsWith('00')) digits = digits.slice(2);
        if (!/^\+?(?:\d|\(\d+\))(?:[\d .-]|\(\d+\))*$/.test(value) ||
            !/[\d)]$/.test(value) ||
            (international && digits.startsWith('0')) ||
            digits.length < 7 || digits.length > 15) {
          return 'Enter a valid phone number with 7–15 digits. Include your country code for international numbers.';
        }
      }

      return '';
    }

    function validateField(field) {
      var message = validationMessage(field);
      var error = document.getElementById(field.id + '-error');
      if (message) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
      if (error) {
        error.textContent = message;
        error.hidden = !message;
      }
      return !message;
    }

    validationFields.forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    form.addEventListener('input', invalidateHandoff);
    form.addEventListener('change', invalidateHandoff);
    form.addEventListener('click', function (e) {
      if (e.target.closest('.pchip')) invalidateHandoff();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      invalidateHandoff();

      var firstInvalid = null;
      validationFields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      /* ── Build WhatsApp message from form fields ── */
      var name      = (form.querySelector('[name="name"]')      || form.querySelector('#contact-name'))      ? (form.querySelector('[name="name"]')      || form.querySelector('#contact-name')).value.trim()      : '';
      var business  = (form.querySelector('[name="business"]')  || form.querySelector('#contact-business'))  ? (form.querySelector('[name="business"]')  || form.querySelector('#contact-business')).value.trim()  : '';
      var email     = (form.querySelector('[name="email"]')     || form.querySelector('#contact-email'))     ? (form.querySelector('[name="email"]')     || form.querySelector('#contact-email')).value.trim()     : '';
      var phone     = (form.querySelector('[name="phone"]')     || form.querySelector('#contact-phone'))     ? (form.querySelector('[name="phone"]')     || form.querySelector('#contact-phone')).value.trim()     : '';
      var platforms = (form.querySelector('[name="platforms"]') || form.querySelector('#contact-platform'))
        ? (form.querySelector('[name="platforms"]') || form.querySelector('#contact-platform')).value.trim()
        : '';
      var message   = (form.querySelector('[name="message"]')   || form.querySelector('#contact-message'))   ? (form.querySelector('[name="message"]')   || form.querySelector('#contact-message')).value.trim()   : '';

      // Use the selected option's approved label, not raw query-string text.
      var serviceLabel = serviceField && serviceField.value && serviceField.selectedIndex >= 0
        ? serviceField.options[serviceField.selectedIndex].textContent.trim() : '';

      var text =
        'Hi BazUp Media! I just filled out your contact form.\n\n' +
        'Name: '     + name     + '\n' +
        'Business: ' + business + '\n' +
        (email     ? 'Email: '              + email     + '\n' : '') +
        (phone     ? 'My WhatsApp/Phone: '  + phone     + '\n' : '') +
        (serviceLabel ? 'Service of interest: ' + serviceLabel + '\n' : '') +
        (platforms ? 'Platforms: '          + platforms + '\n' : '') +
        '\nMessage:\n' + message;

      var waUrl = 'https://wa.me/923270880908?text=' + encodeURIComponent(text);

      /* Keep all inquiry fields and platform selections available for retry or editing.
         WhatsApp does not report whether the customer actually sends the message. */
      if (link) link.href = waUrl;
      if (status) status.classList.add('show');

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    // Enable the fields only after the validated handoff is installed.
    // Without JavaScript, the direct WhatsApp link remains available and
    // no personal details can be entered into a native GET submission.
    $$('[data-contact-fields]', form).forEach(function (fieldset) { fieldset.disabled = false; });
    if (serviceField) serviceField.disabled = false;
    const submitButton = $('[type="submit"]', form);
    if (submitButton) submitButton.disabled = false;
  }

  /* ── One-time, progressively enhanced motion ───────────────── */
  function initMotion() {
    if (!('IntersectionObserver' in window) || !window.matchMedia) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;

    // Content is visible by default. Only visible regions receive a short
    // animation; keyboard focus, missing JS and observer failures never hide it.
    const targets = $$([
      '.home-hero-copy', '.home-hero-visual', '.home-platform-bar',
      '.home-section-heading', '.home-service-card', '.home-process-grid > li',
      '.home-work-grid > div', '.home-faq-grid > div:first-child', '.home-final-panel',
      '.inner-hero-grid > div', '.inner-hero-grid > p',
      '.about-copy', '.approach-panel', '.service-chip', '.tier-card',
      '.portfolio-feature', '.showcase-card', '.contact-info', '.contact-form', '.cta-banner'
    ].join(', '));

    if (!targets.length) return;
    const pending = new Set(targets);
    const observer = new window.IntersectionObserver(function (entries) {
      if (preference.matches) return;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || !pending.delete(entry.target)) return;
        entry.target.classList.add('motion-enter');
        observer.unobserve(entry.target);
      });
      if (!pending.size) observer.disconnect();
    }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });

    targets.forEach(function (el) { observer.observe(el); });

    // Respect changes to OS/browser accessibility preferences mid-session.
    if (preference.addEventListener) {
      preference.addEventListener('change', function (event) {
        if (!event.matches) return;
        observer.disconnect();
        pending.clear();
        targets.forEach(function (el) { el.classList.remove('motion-enter'); });
      });
    }
  }

  /* ── Boot ────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    setActiveNav();
    initNavScroll();
    initMobileMenu();
    initPlatformChips();
    initContactForm();
    initMotion();
  });
})();
