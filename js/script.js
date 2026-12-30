/**
 * SAVED BY GRACE CHURCH - OFFICIAL JAVASCRIPT
 * Modern, Interactive, Responsive Church Website Logic
 * Features: Mobile Nav, Smooth Scroll, Scrollspy, Reveal Animations,
 * Filterable Gallery & Lightbox, Sermon Player Modal, Event Countdown,
 * Interactive Modals (Visit, Ministry, Event), Form Validation, Toast System.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const isMobile = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches
    || document.documentElement.classList.contains('lite-mode');
  // Lazy-load everything except images visible on first paint
  document.querySelectorAll('img').forEach(img => {
    if (img.matches('.hero-bg-image, .nav-logo-img, .hero-logo-img, .splash-logo-img')) return;
    img.loading = 'lazy';
    img.decoding = 'async';
  });
  /* ==========================================================================
     1. DYNAMIC YEAR IN FOOTER
     ========================================================================== */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     2. STICKY NAVBAR SCROLL STATE
     ========================================================================== */
  const navbar = document.getElementById('navbar');
  const handleNavbarScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* ==========================================================================
     3. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMobileNav = () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  const closeMobileNav = () => {
    if (navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  };

  if (navToggle) {
    navToggle.addEventListener('click', toggleMobileNav);
  }

  navLinks.forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Close when clicking outside mobile drawer
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !navToggle.contains(e.target)) {
      closeMobileNav();
    }
  });

  /* ==========================================================================
     4. SMOOTH SCROLLING WITH NAVBAR OFFSET
     ========================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const navHeight = navbar ? navbar.offsetHeight : 80;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ==========================================================================
     5. SCROLLSPY (ACTIVE NAVIGATION HIGHLIGHTING)
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const highlightActiveNav = () => {
    const scrollY = window.pageYOffset;
    const navHeight = navbar ? navbar.offsetHeight + 20 : 100;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - navHeight;
      const sectionId = current.getAttribute('id');
      const matchingNavLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

      if (matchingNavLink) {
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          matchingNavLink.classList.add('active');
        } else {
          matchingNavLink.classList.remove('active');
        }
      }
    });
  };
  window.addEventListener('scroll', highlightActiveNav, { passive: true });
  highlightActiveNav();

  /* ==========================================================================
   6. SCROLL REVEAL ANIMATIONS (per-section styles + stagger)
   ========================================================================== */
  // [selector, variant class] - adds the effect without editing the HTML
  const revealMap = [
    ['.about-text-content', 'reveal-left'],
    ['.about-image-wrapper', 'reveal-right'],
    ['.about-highlight-card', 'reveal-pop'],
    ['.pastor-welcome-card', 'reveal-zoom'],
    ['.visitor-welcome-banner', 'reveal-zoom'],
    ['.visitor-perk', 'reveal-pop'],
    ['.featured-event-banner', 'reveal-zoom'],
    ['.countdown-segment', 'reveal-pop'],
    ['.contact-info-col', 'reveal-left'],
    ['.contact-form-card', 'reveal-right'],
    ['.footer-top > div', 'reveal-on-scroll']   // plain fade-up
  ];

  revealMap.forEach(([selector, variant]) => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add('reveal-on-scroll');
      if (variant !== 'reveal-on-scroll') el.classList.add(variant);
    });
  });
  // Replace the observer section in script.js with this:

  const verse = '"For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:"';
  const words = verse.split(' ').map((w, i) => `<span class="word" style="transition-delay:${i * 40}ms">${w}</span>`).join(' ');
  const el = document.getElementById('revelationVerse');
  if (el) el.innerHTML = words;

  const verseCard = el?.closest('.hero-verse-card');
  if (verseCard) {
    const wordElements = () => verseCard.querySelectorAll('.word');

    const reset = () => wordElements().forEach(w => w.classList.remove('revealed'));
    const reveal = () => wordElements().forEach(w => w.classList.add('revealed'));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          reveal(); // entering viewport → animate in
        } else {
          reset();  // leaving viewport → reset for next time
        }
      });
    }, { threshold: 0.6 }); // adjust threshold if needed (0.6 = 60% visible)

    observer.observe(verseCard);
  }

  // Stagger siblings: 0 / 120 / 240 ms, repeating every 3 so later rows don't wait long
  const revealElements = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  const siblingCount = new Map();
  revealElements.forEach(el => {
    const parent = el.parentElement;
    const i = siblingCount.get(parent) || 0;
    siblingCount.set(parent, i + 1);
    el.style.setProperty('--reveal-delay', `${(i % 3) * 120}ms`);
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('revealed');
        observer.unobserve(el);

        // Clean up after the animation so hover effects and other transitions work normally
        setTimeout(() => {
          el.style.removeProperty('--reveal-delay');
          el.style.transitionDelay = '0ms';
        }, 1500);
      });
    }, { root: null, threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  /* ----- "40+" years counter (replays every time it's on screen) ----- */
  const accentNumber = document.querySelector('.accent-number');
  if (accentNumber && 'IntersectionObserver' in window) {
    const target = parseInt(accentNumber.textContent, 10) || 40;
    let rafId = null;

    const runCounter = () => {
      cancelAnimationFrame(rafId);
      const start = performance.now();
      const duration = 1800;
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        accentNumber.textContent = Math.round(target * eased) + '+';
        if (p < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        runCounter();
      } else {
        // reset when it leaves the screen so it can count again
        cancelAnimationFrame(rafId);
        accentNumber.textContent = '0+';
      }
    }, { threshold: 0.6 });

    counterObserver.observe(accentNumber);
  }

  /* ----- Scroll progress bar + hero parallax ----- */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  const heroBg = document.querySelector('.hero-bg-wrapper');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Current palette colour (canvas images can't use CSS variables directly)
  const cssVar = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;

  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

    if (heroBg && !reduceMotion && !isMobile && window.scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${window.scrollY * 0.25}px)`;
    }
  }, { passive: true });
  // Ministries coverflow: auto-advances, pauses on hover or keyboard focus
  const flow = document.querySelector('.ministries-grid');
  if (flow) {
    const cards = Array.from(flow.querySelectorAll('.ministry-card'));
    const count = cards.length;
    let active = 0;
    let startX = null;
    let swiped = false;

    const show = index => {
      active = (index + count) % count;
      cards.forEach((card, i) => {
        // shortest way round the loop: -3..2 for six cards
        const offset = (i - active + count + Math.floor(count / 2)) % count - Math.floor(count / 2);
        card.classList.toggle('is-wrapping', Math.abs(offset - (card.dataset.offset || 0)) > 1);
        card.dataset.offset = offset;
        card.classList.toggle('is-active', offset === 0);
      });
    };

    flow.classList.add('coverflow');
    show(0);

    cards.forEach((card, i) => {
      card.addEventListener('click', () => { if (!swiped && i !== active) show(i); }); // a drag also ends in a click
      card.addEventListener('focusin', () => show(i));
    });

    flow.addEventListener('pointerdown', e => { startX = e.clientX; swiped = false; });
    flow.addEventListener('pointerup', e => {
      swiped = startX !== null && Math.abs(e.clientX - startX) > 40;
      if (swiped) show(active + (e.clientX < startX ? 1 : -1));
      startX = null;
    });
    // Mouse wheel / trackpad over a card moves the carousel
    let run = 0;
    let lastStep = 0;
    flow.addEventListener('wheel', e => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta || e.ctrlKey || !e.target.closest('.ministry-card')) return;
      const direction = Math.sign(delta);
      const resting = Date.now() - lastStep < 400;
      // after every card has been shown, let the page scroll on so visitors are not stuck here
      if (!resting && run * direction >= count - 1) return;
      e.preventDefault();
      if (resting) return;
      lastStep = Date.now();
      run = run * direction > 0 ? run + direction : direction;
      show(active + direction);
    }, { passive: false });
    flow.addEventListener('mouseleave', () => { run = 0; });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(() => {
        if (!flow.querySelector('.ministry-card:hover') && !flow.querySelector(':focus-visible')) show(active + 1);
      }, 1500);
    }
  }
  /* ==========================================================================
   HERO BACKGROUND VIDEO
   One random video per visit, from a different list on phones and on computers.
   The photo stays underneath as the poster and as the fallback.
   ========================================================================== */
  const HERO_VIDEOS = {
    desktop: ['videos/hero-pc-1.mp4', 'videos/hero-pc-2.mp4', 'videos/hero-pc-3.mp4'],
    mobile: ['videos/hero-mobile-1.mp4', 'videos/hero-mobile-2.mp4', 'videos/hero-mobile-3.mp4']
  };

  const heroWrap = document.querySelector('.hero-bg-wrapper');
  const heroPhoto = heroWrap && heroWrap.querySelector('.hero-bg-image');
  const saveData = navigator.connection && navigator.connection.saveData;
  const heroList = HERO_VIDEOS[isMobile ? 'mobile' : 'desktop'];

  // No video for reduced motion, data saver or the lightweight in-app browsers: the photo stays
  if (heroWrap && heroPhoto && heroList.length && !reduceMotion && !saveData
    && !document.documentElement.classList.contains('lite-mode')) {
    // pick at random, but not the one shown on the previous visit
    const key = `heroVideo-${isMobile ? 'm' : 'd'}`;
    let last = -1;
    try { last = Number(sessionStorage.getItem(key)); } catch (e) { /* storage blocked: just pick */ }
    let pick = Math.floor(Math.random() * heroList.length);
    if (heroList.length > 1 && pick === last) pick = (pick + 1) % heroList.length;
    try { sessionStorage.setItem(key, pick); } catch (e) { /* ignore */ }

    const video = document.createElement('video');
    video.className = 'hero-bg-video';
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = 'metadata';
    video.poster = heroPhoto.getAttribute('src');
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('tabindex', '-1');
    video.src = heroList[pick];

    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    // missing file or unsupported format: drop the video, the photo is still there
    video.addEventListener('error', () => video.remove());
    heroPhoto.after(video);
    video.play().catch(() => { /* autoplay refused: the poster photo stays visible */ });

    // Save battery and data while the hero is off screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => { });
        else video.pause();
      }).observe(heroWrap);
    }
  }
  /* ==========================================================================
   SECTION ENTRANCE EFFECTS (replays every time the section is scrolled to)
   ========================================================================== */
  // Tagline rotator: Saved -> Live -> Grow
  const rotatorWords = document.querySelectorAll('.rotator-word');
  if (rotatorWords.length) {
    let current = 0;
    setInterval(() => {
      const previous = rotatorWords[current];
      current = (current + 1) % rotatorWords.length;
      rotatorWords.forEach(word => word.classList.remove('is-leaving'));
      previous.classList.replace('is-active', 'is-leaving');
      rotatorWords[current].classList.add('is-active');
    }, 1500);
  }

  // Mark a section "in-view" while it crosses the middle band of the screen
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      });
    }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });

    document.querySelectorAll('.section').forEach(sec => sectionObserver.observe(sec));
  } else {
    document.querySelectorAll('.section').forEach(sec => sec.classList.add('in-view'));
  }
  // Section titles replay their entrance whenever the header itself is on screen (works both directions)
  if ('IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => entry.target.classList.toggle('header-in', entry.isIntersecting));
    }, { threshold: 0.5 });
    document.querySelectorAll('.section-header').forEach(h => headerObserver.observe(h));
  } else {
    document.querySelectorAll('.section-header').forEach(h => h.classList.add('header-in'));
  }

  /* ----- Hero content: replay entrance every time the hero is scrolled to ----- */
  const heroSection = document.getElementById('home');
  const heroContent = document.querySelector('.hero-content');
  if (heroSection && heroContent) {
    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.intersectionRatio >= 0.15) {
            heroContent.classList.add('hero-play');
          } else if (!entry.isIntersecting) {
            // fully off screen: reset so it can play again
            heroContent.classList.remove('hero-play');
          }
        });
      }, { threshold: [0, 0.15] });
      heroObserver.observe(heroSection);
    } else {
      heroContent.classList.add('hero-play');
    }
  }
  /* ==========================================================================
   6b. DARK / LIGHT MODE TOGGLE (moon <-> sun; default follows the time of day)
   ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const THEME_KEY = 'sgc_theme';
    const PERIOD_KEY = 'sgc_theme_period';
    const rootEl = document.documentElement;
    const themeIcon = themeToggle.querySelector('i');

    // Schedule (visitor's local time): light 6:00 AM - 6:00 PM, dark 6:01 PM - 5:59 AM
    // Returns a unique id for the current day/night stretch, e.g. "day:2026-12-06" or "night:2026-12-06"
    // (the night after 6 PM on the 6th runs until 6 AM on the 7th and keeps the 6th's date)
    const getPeriod = () => {
      const d = new Date();
      const mins = d.getHours() * 60 + d.getMinutes();
      const isDay = mins >= 360 && mins <= 1080;
      const s = new Date(d.getTime() - 6 * 3600000);
      return (isDay ? 'day:' : 'night:') + s.getFullYear() + '-' + (s.getMonth() + 1) + '-' + s.getDate();
    };

    const applyTheme = (dark) => {
      if (dark) {
        rootEl.setAttribute('data-theme', 'dark');
      } else {
        rootEl.removeAttribute('data-theme');
      }
      if (themeIcon) themeIcon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.title = label;
    };

    // The head script already picked the theme before paint; sync the button to it
    applyTheme(rootEl.getAttribute('data-theme') === 'dark');

    // Manual choice: kept only until the next 6 AM / 6 PM switch, then the schedule takes over
    themeToggle.addEventListener('click', () => {
      const goDark = rootEl.getAttribute('data-theme') !== 'dark';
      applyTheme(goDark);
      try {
        localStorage.setItem(THEME_KEY, goDark ? 'dark' : 'light');
        localStorage.setItem(PERIOD_KEY, getPeriod());
      } catch (e) { }
    });

    // If the page stays open across 6:00 AM / 6:01 PM, follow the schedule automatically
    let lastPeriod = getPeriod();
    setInterval(() => {
      const p = getPeriod();
      if (p === lastPeriod) return;
      lastPeriod = p;
      try { localStorage.removeItem(THEME_KEY); localStorage.removeItem(PERIOD_KEY); } catch (e) { }
      applyTheme(p.indexOf('night') === 0);
    }, 15000);
  }
  /* ==========================================================================
 6c. COLOUR PALETTE PICKER (floating circles above the dark / light button)
 Click a circle: it floats to the centre of the screen, then the new colours
 "paint" the page outward from there.
 ========================================================================== */
  const palettePicker = document.getElementById('palettePicker');
  if (palettePicker) {
    const rootEl = document.documentElement;
    const toggle = document.getElementById('paletteToggle');
    const dots = palettePicker.querySelectorAll('.palette-dot');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const NAV = {
      royal: '#0a192f', emerald: '#07241a', burgundy: '#2a0b13', violet: '#1a0d30',
      ocean: '#08242a', copper: '#16191d', sky: '#0d1340',
      'pink-white': '#d63384', 'pink-black': '#240a16',
      'charcoal-gray': '#2d3748', 'acid-yellow': '#17180a', glass: '#16205a'
    };

    const currentPalette = () => rootEl.getAttribute('data-palette') || 'royal';

    // Applies a palette instantly (no animation)
    const setPalette = (id) => {
      if (!NAV[id]) id = 'royal';
      if (id === 'royal') rootEl.removeAttribute('data-palette');
      else rootEl.setAttribute('data-palette', id);
      dots.forEach(d => d.setAttribute('aria-pressed', String(d.dataset.palette === id)));
      if (metaTheme) metaTheme.setAttribute('content', NAV[id]);
    };
    setPalette('royal');

    // Animated version: blob floats to the centre, then the colour spreads over the page
    let painting = false;
    const paintTo = async (dot) => {
      const id = dot.dataset.palette;
      if (painting || id === currentPalette()) return;
      if (reduceMotion) { setPalette(id); return; }
      painting = true;

      const r = dot.getBoundingClientRect();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const endScale = 3;

      // 1. a copy of the clicked circle, placed exactly on top of it
      const blob = document.createElement('div');
      blob.className = 'palette-blob';
      Object.assign(blob.style, {
        left: r.left + 'px', top: r.top + 'px',
        width: r.width + 'px', height: r.height + 'px',
        backgroundImage: getComputedStyle(dot).backgroundImage
      });
      document.body.appendChild(blob);

      try {
        // 2. float to the middle of the screen along a small arc, growing as it goes
        await blob.animate([
          { transform: 'translate(0, 0) scale(1)' },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 50}px) scale(1.9)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(${endScale})` }
        ], { duration: 850, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }).finished;

        // 3. a short hover at the centre
        await blob.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${endScale})` },
          { transform: `translate(${dx}px, ${dy - 8}px) scale(${endScale * 1.1})` },
          { transform: `translate(${dx}px, ${dy}px) scale(${endScale})` }
        ], { duration: 350, easing: 'ease-in-out', fill: 'forwards' }).finished;
      } catch (e) { /* animation cancelled: carry on and paint anyway */ }

      // 4. paint: new colours spread from the blob until they cover the whole page
      const startR = (r.width * endScale) / 2;
      const endR = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      const clip = [
        `circle(${startR}px at ${cx}px ${cy}px)`,
        `circle(${endR}px at ${cx}px ${cy}px)`
      ];
      const grow = { duration: 1000, easing: 'cubic-bezier(.4,0,.2,1)' };

      try {
        if (document.startViewTransition) {
          // Real reveal: the page already has the new palette underneath
          const vt = document.startViewTransition(() => { blob.remove(); setPalette(id); });
          await vt.ready;
          rootEl.animate({ clipPath: clip }, { ...grow, pseudoElement: '::view-transition-new(root)' });
          await vt.finished;
        } else {
          // Fallback (older browsers): a coloured sheet grows, palette swaps, sheet fades
          const sheet = document.createElement('div');
          sheet.className = 'palette-paint-overlay';
          sheet.style.background = getComputedStyle(dot).getPropertyValue('--sw-a').trim() || '#000';
          document.body.appendChild(sheet);
          await sheet.animate({ clipPath: clip }, { ...grow, fill: 'forwards' }).finished;
          blob.remove();
          setPalette(id);
          await sheet.animate({ opacity: [1, 0] }, { duration: 500, fill: 'forwards' }).finished;
          sheet.remove();
        }
      } catch (e) {
        blob.remove();
        setPalette(id);
      }
      painting = false;
    };

    dots.forEach(d => d.addEventListener('click', () => paintTo(d)));

    // Hide / show the circles
    const setOpen = (open, save) => {
      palettePicker.classList.toggle('is-hidden', !open);
      const label = open ? 'Hide colour palettes' : 'Show colour palettes';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-palette';
      if (save) { try { localStorage.setItem('sgc_palette_open', open ? '1' : '0'); } catch (e) { } }
    };
    // Palette stays closed on page load; user can open it by clicking the toggle
    try { localStorage.removeItem('sgc_palette_open'); } catch (e) { }
    setOpen(false, false);
    toggle.addEventListener('click', () => setOpen(palettePicker.classList.contains('is-hidden'), true));
  }
  /* ==========================================================================
     7. BACK TO TOP BUTTON
     ========================================================================== */
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  /* ==========================================================================
     8. TOAST NOTIFICATION SYSTEM
     ========================================================================== */
  const toastContainer = document.getElementById('toastContainer');
  const showToast = (message, type = 'info', duration = 4500) => {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconClass = 'fa-solid fa-circle-info';
    if (type === 'success') iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-exclamation';

    toast.innerHTML = `
      <div class="toast-message">
        <i class="${iconClass}"></i>
        <span>${message}</span>
      </div>
      <button class="toast-close" style="color: rgba(255,255,255,0.7); cursor: pointer;" aria-label="Close notification">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    toastContainer.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.remove();
    });

    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(40px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  };
  // Load the hCaptcha script only when someone touches a form, so no picture
  // challenge can pop up while they just browse (songs, Bible, games).
  let captchaLoaded = false;
  const loadCaptcha = () => {
    if (captchaLoaded) return;
    captchaLoaded = true;
    const s = document.createElement('script');
    s.src = 'https://web3forms.com/client/script.js';
    s.async = true;
    document.head.appendChild(s);
  };
  document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('form')) loadCaptcha(); });
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest && e.target.closest('form, .open-visit-modal-btn, .open-event-btn')) loadCaptcha();
  });
  /* ==========================================================================
    FORM SENDER (emails every form to the church inbox via Web3Forms)
    ========================================================================== */
  const FORM_KEY = 'fe322541-6bdf-48da-97e5-5e91d9f93432';

  // Spam protection:
  //  - Honeypot: every form has a hidden "botcheck" checkbox. People never see it;
  //    if a bot ticks it, Web3Forms rejects the submission.
  //  - hCaptcha: forms with a .h-captcha widget send its answer, which Web3Forms verifies.
  const getCaptchaToken = (form) => {
    const field = form && form.querySelector('[name="h-captcha-response"]');
    return field ? field.value : '';
  };

  const resetCaptcha = (form) => {
    if (form && form.querySelector('.h-captcha') && window.hcaptcha) {
      try { window.hcaptcha.reset(); } catch (e) { }
    }
  };

  const sendForm = async (subject, fields, form) => {
    const extra = {};
    const honeypot = form && form.querySelector('[name="botcheck"]');
    if (honeypot && honeypot.checked) extra.botcheck = true;

    if (form && form.querySelector('.h-captcha')) {
      extra['h-captcha-response'] = getCaptchaToken(form);
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: FORM_KEY,
          subject: subject,
          from_name: 'Saved by Grace Church Website',
          ...fields,
          ...extra
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Send failed');
    } finally {
      // A captcha answer can only be used once, so clear it after every attempt
      resetCaptcha(form);
    }
  };
  /* ==========================================================================
     9. EVENT COUNTDOWN TIMER
     ========================================================================== */
  const countdownDays = document.getElementById('countDays');
  const countdownHours = document.getElementById('countHours');
  const countdownMinutes = document.getElementById('countMins');
  const countdownSeconds = document.getElementById('countSecs');

  if (countdownDays && countdownHours && countdownMinutes && countdownSeconds) {
    // Set target date: Annual Grace Revival Conference - April 18, 2027, 2:00 PM
    const targetDate = new Date(2027, 3, 18, 14, 0, 0);

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        countdownDays.textContent = '00';
        countdownHours.textContent = '00';
        countdownMinutes.textContent = '00';
        countdownSeconds.textContent = '00';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      countdownDays.textContent = String(days).padStart(2, '0');
      countdownHours.textContent = String(hours).padStart(2, '0');
      countdownMinutes.textContent = String(minutes).padStart(2, '0');
      countdownSeconds.textContent = String(seconds).padStart(2, '0');
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* ==========================================================================
     10. FILTERABLE PHOTO GALLERY & LIGHTBOX
     ========================================================================== */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const galleryFilterBtns = document.querySelectorAll('.gallery-filter-btn');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let currentGalleryList = [...galleryItems];
  let currentLightboxIndex = 0;

  // Filter gallery items
  galleryFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      galleryFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterCategory = btn.getAttribute('data-filter');

      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        if (filterCategory === 'all' || itemCategory === filterCategory) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });

      currentGalleryList = galleryItems.filter(item => {
        return filterCategory === 'all' || item.getAttribute('data-category') === filterCategory;
      });
    });
  });

  const openLightbox = (index) => {
    if (!currentGalleryList[index]) return;
    currentLightboxIndex = index;
    const item = currentGalleryList[index];
    const imgEl = item.querySelector('img');
    const titleEl = item.querySelector('.gallery-overlay-title');

    if (lightboxImg && imgEl) {
      lightboxImg.src = imgEl.src;
      lightboxImg.alt = imgEl.alt || 'Church Photo';
    }
    if (lightboxTitle && titleEl) {
      lightboxTitle.textContent = titleEl.textContent;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${index + 1} of ${currentGalleryList.length}`;
    }

    lightboxModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (lightboxModal) {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  const showNextLightbox = () => {
    currentLightboxIndex = (currentLightboxIndex + 1) % currentGalleryList.length;
    openLightbox(currentLightboxIndex);
  };

  const showPrevLightbox = () => {
    currentLightboxIndex = (currentLightboxIndex - 1 + currentGalleryList.length) % currentGalleryList.length;
    openLightbox(currentLightboxIndex);
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const activeIndex = currentGalleryList.indexOf(item);
      if (activeIndex !== -1) {
        openLightbox(activeIndex);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', showNextLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevLightbox);

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  // Keyboard navigation for lightbox
  window.addEventListener('keydown', (e) => {
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNextLightbox();
      if (e.key === 'ArrowLeft') showPrevLightbox();
    }
  });
  /* ==========================================================================
     10b. GALLERY - STACKED CARDS (SHOW ALL IMAGES / SHOW LESS)
     ========================================================================== */
  const galleryGrid = document.getElementById('galleryGrid');

  if (galleryGrid) {
    const DELAY = 4000;
    let slides = galleryItems;
    let current = 0;
    let lastMove = Date.now();
    let inView = false;
    let startX = null;
    let swiped = false;

    const show = index => {
      const total = slides.length;
      const previous = slides[current];
      current = (index + total) % total;
      const maxThumbs = window.innerWidth <= 900 ? 3 : 4;
      // keep one photo spare so there is always a full picture behind the growing one
      const thumbs = Math.min(maxThumbs, Math.max(1, total - 2), total - 1);
      galleryGrid.style.setProperty('--thumbs', thumbs);

      slides.forEach((slide, i) => {
        const k = (i - current + total) % total;
        let pos = 'hidden';
        if (k === 0) pos = 'main';
        else if (k <= thumbs) pos = 'thumb';
        else if (slide === previous) pos = 'prev';
        slide.dataset.pos = pos;
        slide.style.setProperty('--k', pos === 'hidden' ? thumbs + 1 : k);
      });
      lastMove = Date.now();
    };

    const arrow = (step, side, icon, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lightbox-nav-btn lightbox-${side} gallery-arrow`;
      btn.setAttribute('aria-label', label);
      btn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
      btn.addEventListener('click', () => show(current + step));
      galleryGrid.appendChild(btn);
    };
    arrow(-1, 'prev', 'fa-chevron-left', 'Previous photo');
    arrow(1, 'next', 'fa-chevron-right', 'Next photo');

    // Clicking a thumbnail opens it large; only the large photo opens the lightbox
    galleryGrid.addEventListener('click', e => {
      const slide = e.target.closest('.gallery-item');
      if (!slide || (slide.dataset.pos === 'main' && !swiped)) return;
      e.stopPropagation();
      if (!swiped) show(slides.indexOf(slide));
    }, true);

    // Mouse wheel over the thumbnails; elsewhere the page scrolls normally
    let lastWheel = 0;
    galleryGrid.addEventListener('wheel', e => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta || e.ctrlKey || !e.target.closest('[data-pos="thumb"]')) return;
      e.preventDefault();
      if (Date.now() - lastWheel < 500) return;
      lastWheel = Date.now();
      show(current + Math.sign(delta));
    }, { passive: false });

    galleryGrid.addEventListener('pointerdown', e => { startX = e.clientX; swiped = false; });
    galleryGrid.addEventListener('pointerup', e => {
      swiped = startX !== null && Math.abs(e.clientX - startX) > 40;
      if (swiped) show(current + (e.clientX < startX ? 1 : -1));
      startX = null;
    });

    // Runs after section 10's filter
    galleryFilterBtns.forEach(btn => btn.addEventListener('click', () => {
      slides = galleryItems.filter(item => item.style.display !== 'none');
      current = 0;
      show(0);
    }));
    window.addEventListener('resize', () => show(current));

    galleryGrid.classList.add('slider');
    show(0);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) lastMove = Date.now() - DELAY + 1500; // first move soon after scrolling here
      }, { threshold: 0.5 }).observe(galleryGrid);
    } else {
      inView = true;
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(() => {
        const paused = !inView
          || galleryGrid.querySelector('[data-pos="thumb"]:hover, .gallery-arrow:hover, :focus-visible')
          || lightboxModal?.classList.contains('active');
        if (!paused && Date.now() - lastMove >= DELAY) show(current + 1);
      }, 250);
    }
  }
  /* ==========================================================================
     11. MINISTRY DETAILS MODAL
     ========================================================================== */
  const ministryModal = document.getElementById('ministryModal');
  const ministryModalClose = document.getElementById('ministryModalClose');
  const ministryModalTitle = document.getElementById('ministryModalTitle');
  const ministryModalDesc = document.getElementById('ministryModalDesc');
  const ministryModalSchedule = document.getElementById('ministryModalSchedule');
  const ministryModalLeader = document.getElementById('ministryModalLeader');

  const ministryDetailsData = {
    'worship': {
      title: 'Spiritual Upliftment',
      desc: 'A meaningful gathering where brothers and sisters come together to strengthen their faith, encourage one another, and grow spiritually through God’s word, prayer and fellowship.',
      schedule: 'By Schedule or Appointment',
      leader: 'Pastor Joel Tatoy'
    },
    'youth': {
      title: 'Youth Fellowship',
      desc: 'Youth Fellowship is an authentic, energizing community for kids to teens to discover God\'s grace, build lifelong friendships, and grow into courageous disciples of Christ.',
      schedule: 'Youth Fellowship: Every First Sunday at 2:00 PM ',
      leader: 'Shiloh Tatoy'
    },
    'children': {
      title: 'Men And Women Fellowship',
      desc: 'A gathering dedicated to empowering men and women to discover their purpose, strengthen their character, and deepen their relationship with God through faith, unity, and fellowship.',
      schedule: 'By Schedule',
      leader: 'Pastor\s leader'
    },
    'prayer': {
      title: 'Prayer & Intercession Ministry',
      desc: 'A gathering where brothers and sisters unite in prayer, seeking God\'s guidance, expressing gratitude, and strengthening their faith through heartfelt worship and fellowship.',
      schedule: 'By Schedule',
      leader: 'Pastor\s Leader'
    },
    'outreach': {
      title: 'Sportsfest Fellowship',
      desc: 'A church activity that brings brothers and sisters together through friendly sports and games, promoting unity, teamwork, love, and fellowship while glorifying God through sportsmanship and Christian values.',
      schedule: 'Every 1st of May',
      leader: 'Pastor\s Leader'
    },
    'biblestudy': {
      title: 'Bible Study & Discipleship',
      desc: 'A gathering where believers and unbelievers come together to learn, understand, and reflect on God\'s Word, discover His truth, strengthen their faith, and grow in their relationship with Him.',
      schedule: 'By Schedule or Appointment',
      leader: 'Pastor Joel Tatoy'
    }
  };

  document.querySelectorAll('.open-ministry-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const ministryKey = btn.getAttribute('data-ministry');
      const data = ministryDetailsData[ministryKey];
      if (data && ministryModal) {
        if (ministryModalTitle) ministryModalTitle.textContent = data.title;
        if (ministryModalDesc) ministryModalDesc.textContent = data.desc;
        if (ministryModalSchedule) ministryModalSchedule.textContent = data.schedule;
        if (ministryModalLeader) ministryModalLeader.textContent = data.leader;

        ministryModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (ministryModalClose) {
    ministryModalClose.addEventListener('click', () => {
      ministryModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  /* ==========================================================================
     13. EVENT DETAILS MODAL
     ========================================================================== */
  const eventModal = document.getElementById('eventModal');
  const eventModalClose = document.getElementById('eventModalClose');
  const eventModalTitle = document.getElementById('eventModalTitle');
  const eventModalDate = document.getElementById('eventModalDate');
  const eventModalLocation = document.getElementById('eventModalLocation');
  const eventModalDesc = document.getElementById('eventModalDesc');

  let currentEvent = null;
  document.querySelectorAll('.open-event-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = btn.getAttribute('data-title') || 'Church Event';
      const date = btn.getAttribute('data-date') || 'Upcoming Date';
      const loc = btn.getAttribute('data-location') || 'Main Sanctuary, Saved by Grace Church';
      const desc = btn.getAttribute('data-desc') || 'Join us for worship, fellowship, and encouragement.';
      currentEvent = { title, date, loc, desc, start: btn.dataset.start, end: btn.dataset.end };

      if (eventModalTitle) eventModalTitle.textContent = title;
      if (eventModalDate) eventModalDate.textContent = date;
      if (eventModalLocation) eventModalLocation.textContent = loc;
      if (eventModalDesc) eventModalDesc.textContent = desc;

      if (eventModal) {
        eventModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (eventModalClose) {
    eventModalClose.addEventListener('click', () => {
      eventModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }
  // RSVP: email it to the church
  const eventRsvpForm = document.getElementById('eventRsvpForm');
  if (eventRsvpForm) {
    eventRsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = eventRsvpForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      const name = document.getElementById('eventRsvpName').value.trim();
      const email = document.getElementById('eventRsvpEmail').value.trim();

      if (!getCaptchaToken(eventRsvpForm)) {
        showToast('Please complete the captcha ("I am human") check first.', 'error', 5000);
        return;
      }
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      try {
        await sendForm(`Event RSVP: ${currentEvent ? currentEvent.title : 'Church Event'}`, {
          name: name,
          email: email,
          event: currentEvent ? currentEvent.title : '',
          date: currentEvent ? currentEvent.date : '',
          location: currentEvent ? currentEvent.loc : ''
        }, eventRsvpForm);
        eventModal.classList.remove('active');
        document.body.style.overflow = '';
        eventRsvpForm.reset();
        showToast(`Thank you, ${name}! Your RSVP has been received.`, 'success', 6000);
      } catch (err) {
        showToast('Sorry, your RSVP could not be sent. Please try again or call (032) 260 5544.', 'error', 6000);
      }
      btn.disabled = false;
      btn.innerHTML = original;
    });
  }

  // Add to Calendar (opens Google Calendar with the event filled in)
  const eventCalBtn = document.getElementById('eventCalBtn');
  if (eventCalBtn) {
    eventCalBtn.addEventListener('click', () => {
      if (!currentEvent || !currentEvent.start) {
        showToast('Calendar details are not available for this event.', 'error');
        return;
      }
      const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const start = new Date(currentEvent.start);
      const end = new Date(currentEvent.end || start.getTime() + 3 * 60 * 60 * 1000);
      const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
        + '&text=' + encodeURIComponent(currentEvent.title)
        + '&dates=' + fmt(start) + '/' + fmt(end)
        + '&details=' + encodeURIComponent(currentEvent.desc)
        + '&location=' + encodeURIComponent(currentEvent.loc);
      window.open(url, '_blank', 'noopener');
    });
  }
  /* ==========================================================================
     14. PLAN YOUR VISIT MODAL
     ========================================================================== */
  const visitModal = document.getElementById('visitModal');
  const visitModalClose = document.getElementById('visitModalClose');
  const visitForm = document.getElementById('visitForm');

  document.querySelectorAll('.open-visit-modal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (visitModal) {
        visitModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (visitModalClose) {
    visitModalClose.addEventListener('click', () => {
      visitModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  if (visitForm) {
    visitForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = visitForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      const val = (id) => document.getElementById(id)?.value || '';
      const name = val('visitName') || 'Guest';
      const serviceTime = val('visitService') || 'Sunday Service';

      if (!getCaptchaToken(visitForm)) {
        showToast('Please complete the captcha ("I am human") check first.', 'error', 5000);
        return;
      }
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

      try {
        await sendForm(`Plan Your Visit: ${name}`, {
          name: name,
          email: val('visitEmail'),
          service: serviceTime,
          planned_date: val('visitDate'),
          guests: val('visitGuestsCount'),
          children: val('visitKids'),
          notes: val('visitNotes')
        }, visitForm);
        visitModal.classList.remove('active');
        document.body.style.overflow = '';
        visitForm.reset();
        showToast(`Praise God, ${name}! We can't wait to welcome you for ${serviceTime}.`, 'success', 6000);
      } catch (err) {
        showToast('Sorry, we could not send your reservation. Please try again or call (032) 260 5544.', 'error', 6000);
      }

      btn.disabled = false;
      btn.innerHTML = original;
    });
  }

  // Close any modal on backdrop click
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  /* ==========================================================================
   14b. SERVICE CARDS: 3D FLIP (front = title, back = details)
   Hover on desktop, tap on touch, Enter/Space on keyboard.
   ========================================================================== */
  (() => {
    const cards = document.querySelectorAll('.services-container .service-card');
    if (!cards.length) return;

    const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const icons = ['fa-sun', 'fa-music', 'fa-hands-praying'];
    const all = [];

    cards.forEach((card, i) => {
      const title = (card.querySelector('.service-card-title')?.textContent || 'Service').trim();
      const badge = (card.querySelector('.service-badge')?.textContent || '').trim();

      // 1. the existing content moves, untouched, onto the BACK face
      const back = document.createElement('div');
      back.className = 'service-face service-face-back';
      back.append(...Array.from(card.childNodes));
      back.insertAdjacentHTML('afterbegin', '<span class="service-flip-tap" aria-hidden="true"><i class="fa-solid fa-rotate"></i></span>');

      // 2. the FRONT face shows only the title (plus icon and badge)
      const front = document.createElement('div');
      front.className = 'service-face service-face-front';
      front.innerHTML = `
        <span class="service-flip-tap" aria-hidden="true"><i class="fa-solid fa-rotate"></i></span>
        <span class="service-front-icon"><i class="fa-solid ${icons[i % icons.length]}" aria-hidden="true"></i></span>
        ${badge ? `<span class="service-front-badge">${esc(badge)}</span>` : ''}
        <h3 class="service-front-title">${esc(title)}</h3>
        <hr class="service-front-rule">`;

      const flip = document.createElement('div');
      flip.className = 'service-flip';
      flip.append(front, back);
      card.appendChild(flip);

      card.classList.add('is-flip');
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', `${title}. Press Enter to show the details.`);

      const set = (on) => {
        card.classList.toggle('is-flipped', on);
        front.setAttribute('aria-hidden', String(on));
        back.setAttribute('aria-hidden', String(!on));
      };
      set(false);
      card._setFlip = set;
      all.push(card);

      // mouse / pen: hover. Touch: tap. The card itself never rotates, so child elements can't interrupt it.
      let lastType = 'mouse';
      card.addEventListener('pointerdown', (e) => { lastType = e.pointerType || 'mouse'; });
      card.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') set(true); });
      card.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') set(false); });
      card.addEventListener('click', () => {
        if (lastType !== 'touch') return;
        set(!card.classList.contains('is-flipped'));
      });

      // keyboard
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          set(!card.classList.contains('is-flipped'));
        } else if (e.key === 'Escape') {
          set(false);
        }
      });
    });

    // touch: tapping anywhere else flips open cards back to the title
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      all.forEach(card => { if (!card.contains(e.target)) card._setFlip(false); });
    });
  })();

  /* ==========================================================================
   14c. SERVICE CARDS: STACKED -> SCATTERED when the section is on screen,
   stacked again when it scrolls away
   ========================================================================== */
  (() => {
    const box = document.querySelector('.services-container');
    const cards = box ? Array.from(box.querySelectorAll('.service-card')) : [];
    if (!cards.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // the old fade-up would fight the stack animation on the same element
    cards.forEach(c => c.classList.remove('reveal-on-scroll', 'reveal-left', 'reveal-right', 'reveal-zoom', 'reveal-pop', 'reveal-blur'));

    // measure with offsetLeft/offsetTop, which ignore transforms, so the numbers stay right mid-animation
    const measure = () => {
      const cx = cards.reduce((s, c) => s + c.offsetLeft + c.offsetWidth / 2, 0) / cards.length;
      const cy = cards.reduce((s, c) => s + c.offsetTop + c.offsetHeight / 2, 0) / cards.length;
      const mid = (cards.length - 1) / 2;
      cards.forEach((c, i) => {
        const x = c.offsetLeft + c.offsetWidth / 2;
        const y = c.offsetTop + c.offsetHeight / 2;
        const k = i - mid;                                   // -1, 0, 1 for three cards
        c.style.setProperty('--sx', `${(cx - x + k * 10).toFixed(1)}px`);
        c.style.setProperty('--sy', `${(cy - y + Math.abs(k) * 6).toFixed(1)}px`);
        c.style.setProperty('--sr', `${(k * 6).toFixed(1)}deg`);
        c.style.setProperty('--sz', String(10 - Math.abs(Math.round(k))));   // middle card on top
      });
    };

    const setStacked = (stacked) => {
      cards.forEach((c, i) => {
        // fan out left to right; collapse right to left
        c.style.setProperty('--stack-delay', `${((stacked ? cards.length - 1 - i : i) * 0.1).toFixed(2)}s`);
        if (stacked && c._setFlip && !c.matches(':hover')) c._setFlip(false);     // a flipped card turns back before stacking
      });
      box.classList.toggle('is-stacked', stacked);
    };

    measure();
    box.classList.add('is-stacked');                         // start as a pile

    // The pile stays visible for a moment before it fans out, so slow and fast scrollers both see it.
    const FAN_OUT_WAIT = 1000;   // ms the section must be on screen before the cards fan out
    const STACK_WAIT = 150;     // ms after it leaves the middle of the screen before the cards stack
    let timer = 0;

    // Fan out once at least half of the cards area is on screen; stack again once less than half is.
    // "Half" is measured against the smaller of the cards area and the screen, so tall phone
    // layouts (three cards in one column) work too.
    const HALF = 0.5;
    let wanted = false;          // false = stacked, true = fanned out
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);

    new IntersectionObserver(([entry]) => {
      const viewH = (entry.rootBounds && entry.rootBounds.height) || window.innerHeight;
      const basis = Math.min(entry.boundingClientRect.height, viewH) || 1;
      const visible = entry.isIntersecting ? entry.intersectionRect.height / basis : 0;
      const next = visible >= HALF;
      if (next === wanted) return;             // no change in state: leave any pending timer alone
      wanted = next;

      clearTimeout(timer);                     // scrolling back and forth cancels a pending change
      timer = setTimeout(() => {
        measure();
        setStacked(!wanted);
      }, wanted ? FAN_OUT_WAIT : STACK_WAIT);
    }, { threshold: thresholds }).observe(box);

    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    // after the cards finish moving, flip the one the mouse is resting on
    let lastMouse = null;
    document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') lastMouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    box.addEventListener('transitionend', (e) => {
      if (e.propertyName !== 'transform' || !lastMouse) return;
      const el = document.elementFromPoint(lastMouse.x, lastMouse.y);
      const hit = el && el.closest('.services-container .service-card');
      cards.forEach(c => { if (c._setFlip && !('ontouchstart' in window)) c._setFlip(c === hit); });
    });
  })();

  /* ==========================================================================
     15. CONTACT FORM VALIDATION & SUBMISSION
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const phoneInput = document.getElementById('contactPhone');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setError = (input, message) => {
      const group = input.closest('.form-group');
      if (group) {
        group.classList.add('has-error');
        let errorEl = group.querySelector('.form-error-msg');
        if (!errorEl) {
          errorEl = document.createElement('span');
          errorEl.className = 'form-error-msg';
          group.appendChild(errorEl);
        }
        errorEl.textContent = message;
      }
    };

    const clearError = (input) => {
      const group = input.closest('.form-group');
      if (group) {
        group.classList.remove('has-error');
      }
    };

    // Live validation triggers on input
    [nameInput, emailInput, subjectInput, messageInput].forEach(inp => {
      if (inp) {
        inp.addEventListener('input', () => clearError(inp));
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        setError(nameInput, 'Please provide your full name (at least 2 letters).');
        isValid = false;
      } else {
        clearError(nameInput);
      }

      if (!emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
        setError(emailInput, 'Please enter a valid email address.');
        isValid = false;
      } else {
        clearError(emailInput);
      }

      if (!subjectInput.value.trim() || subjectInput.value.trim().length < 3) {
        setError(subjectInput, 'Please enter a message subject.');
        isValid = false;
      } else {
        clearError(subjectInput);
      }

      if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
        setError(messageInput, 'Please write your message or prayer request (at least 10 characters).');
        isValid = false;
      } else {
        clearError(messageInput);
      }
      // hCaptcha must be completed
      const captchaBox = contactForm.querySelector('.h-captcha');
      if (captchaBox) {
        const captchaGroup = captchaBox.closest('.form-group');
        if (!getCaptchaToken(contactForm)) {
          if (captchaGroup) {
            captchaGroup.classList.add('has-error');
            captchaGroup.querySelector('.form-error-msg').textContent = 'Please complete the captcha ("I am human") check.';
          }
          isValid = false;
        } else if (captchaGroup) {
          captchaGroup.classList.remove('has-error');
        }
      }
      if (!isValid) {
        showToast('Please fix the highlighted fields in the form.', 'error');
        return;
      }

      // Simulate sending
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending message...';

      const categorySelect = document.getElementById('contactCategory');
      sendForm(`${categorySelect.options[categorySelect.selectedIndex].text}: ${subjectInput.value.trim()}`, {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        category: categorySelect.options[categorySelect.selectedIndex].text,
        message: messageInput.value.trim(),
        newsletter: document.getElementById('contactNewsletter').checked ? 'Yes' : 'No'
      }, contactForm)
        .then(() => {
          contactForm.reset();
          showToast('Grace and peace! Your message has been received. Our pastoral team will get back to you shortly.', 'success', 6000);
        })
        .catch(() => {
          showToast('Sorry, your message could not be sent. Please try again or call (032) 260 5544.', 'error', 6000);
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        });
    });
  }

  /* ==========================================================================
     16. NEWSLETTER SUBSCRIPTION FORM
     ========================================================================== */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const email = input ? input.value.trim() : '';

      if (email && !getCaptchaToken(newsletterForm)) {
        showToast('Please complete the captcha ("I am human") check first.', 'error', 5000);
        return;
      }

      if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendForm('New Grace Devotional subscriber', { email: email, message: 'Please add this email to the weekly devotional list.' }, newsletterForm)
          .then(() => {
            showToast('Thank you! You are now subscribed to Saved by Grace Church weekly devotionals.', 'success');
            newsletterForm.reset();
          })
          .catch(() => showToast('Could not subscribe right now. Please try again later.', 'error'));
      } else {
        showToast('Please enter a valid email address to subscribe.', 'error');
      }
    });
  }

  /* ==========================================================================
     17. DAILY BIBLE VERSE SPLASH PAGE & API INTEGRATION
     ========================================================================== */
  const splashScreen = document.getElementById('splashScreen');
  const splashSkipBtn = document.getElementById('splashSkipBtn');
  const splashEnterBtn = document.getElementById('splashEnterBtn');
  const splashRememberCheck = document.getElementById('splashRememberCheck');
  const splashDate = document.getElementById('splashDate');
  const splashLoader = document.getElementById('splashLoader');
  const splashScriptureContent = document.getElementById('splashScriptureContent');
  const splashVerseText = document.getElementById('splashVerseText');
  const splashRefText = document.getElementById('splashRefText');
  const splashListenBtn = document.getElementById('splashListenBtn');
  const splashListenText = document.getElementById('splashListenText');
  const splashCopyBtn = document.getElementById('splashCopyBtn');
  const splashCopyText = document.getElementById('splashCopyText');
  const splashShareBtn = document.getElementById('splashShareBtn');
  const splashNewVerseBtn = document.getElementById('splashNewVerseBtn');
  const openSplashTriggers = document.querySelectorAll('.open-splash-trigger');

  const STORAGE_KEY = 'sgc_splash_dismissed_date';
  const getTodayDateKey = () => new Date().toISOString().slice(0, 10);

  // Set formatted devotional date
  if (splashDate) {
    const now = new Date();
    splashDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  // Curated 31-Day King James Version (KJV) Devotionals for daily plan and offline fallback
  const KJV_DEVOTIONALS = [
    {
      reference: "Ephesians 2:8–9",
      text: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.",
      version: "KJV"
    },
    {
      reference: "John 3:16",
      text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
      version: "KJV"
    },
    {
      reference: "Proverbs 3:5–6",
      text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.",
      version: "KJV"
    },
    {
      reference: "Philippians 4:13",
      text: "I can do all things through Christ which strengtheneth me.",
      version: "KJV"
    },
    {
      reference: "Jeremiah 29:11",
      text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
      version: "KJV"
    },
    {
      reference: "Romans 8:28",
      text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.",
      version: "KJV"
    },
    {
      reference: "Psalm 23:1–3",
      text: "The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.",
      version: "KJV"
    },
    {
      reference: "Isaiah 40:31",
      text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
      version: "KJV"
    },
    {
      reference: "Matthew 11:28–29",
      text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls.",
      version: "KJV"
    },
    {
      reference: "Isaiah 1:18",
      text: "Come now, and let us reason together, saith the LORD: though your sins be as scarlet, they shall be as white as snow; though they be red like crimson, they shall be as wool.",
      version: "KJV"
    },
    {
      reference: "2 Corinthians 5:17",
      text: "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.",
      version: "KJV"
    },
    {
      reference: "Joshua 1:9",
      text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
      version: "KJV"
    },
    {
      reference: "Psalm 46:1",
      text: "God is our refuge and strength, a very present help in trouble.",
      version: "KJV"
    },
    {
      reference: "Romans 12:2",
      text: "And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.",
      version: "KJV"
    },
    {
      reference: "Hebrews 11:1",
      text: "Now faith is the substance of things hoped for, the evidence of things not seen.",
      version: "KJV"
    },
    {
      reference: "Galatians 2:20",
      text: "I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.",
      version: "KJV"
    },
    {
      reference: "2 Timothy 1:7",
      text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.",
      version: "KJV"
    },
    {
      reference: "Psalm 119:105",
      text: "Thy word is a lamp unto my feet, and a light unto my path.",
      version: "KJV"
    },
    {
      reference: "Romans 5:8",
      text: "But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.",
      version: "KJV"
    },
    {
      reference: "1 John 4:19",
      text: "We love him, because he first loved us.",
      version: "KJV"
    },
    {
      reference: "Philippians 4:6–7",
      text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.",
      version: "KJV"
    },
    {
      reference: "Psalm 91:1–2",
      text: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty. I will say of the LORD, He is my refuge and my fortress: my God; in him will I trust.",
      version: "KJV"
    },
    {
      reference: "1 Thessalonians 5:16–18",
      text: "Rejoice evermore. Pray without ceasing. In every thing give thanks: for this is the will of God in Christ Jesus concerning you.",
      version: "KJV"
    },
    {
      reference: "Colossians 3:14–15",
      text: "And above all these things put on charity, which is the bond of perfectness. And let the peace of God rule in your hearts, to the which also ye are called in one body; and be ye thankful.",
      version: "KJV"
    },
    {
      reference: "Lamentations 3:22–23",
      text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
      version: "KJV"
    },
    {
      reference: "James 1:5",
      text: "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.",
      version: "KJV"
    },
    {
      reference: "Psalm 27:1",
      text: "The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?",
      version: "KJV"
    },
    {
      reference: "Proverbs 16:3",
      text: "Commit thy works unto the LORD, and thy thoughts shall be established.",
      version: "KJV"
    },
    {
      reference: "1 Peter 5:7",
      text: "Casting all your care upon him; for he careth for you.",
      version: "KJV"
    },
    {
      reference: "John 14:6",
      text: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.",
      version: "KJV"
    },
    {
      reference: "Revelation 21:4",
      text: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.",
      version: "KJV"
    }
  ];

  let currentVerse = {
    text: '',
    reference: '',
    version: 'KJV'
  };
  let isSpeaking = false;

  // Clean scripture text formatting
  const cleanVerseText = (str) => {
    return str
      .replace(/[\r\n]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[“"\s]+|[”"\s]+$/g, '')
      .trim();
  };
  // The splash must never scroll: shrink the verse until the whole card fits the screen.
  // shortcut: 11px floor, below that the CSS height breakpoints are what keep tiny screens fitting.
  const fitSplash = () => {
    const card = splashScreen && splashScreen.querySelector('.splash-card');
    if (!card || !splashVerseText) return;
    splashVerseText.style.fontSize = '';
    let px = parseFloat(getComputedStyle(splashVerseText).fontSize);
    while (px > 11 && card.getBoundingClientRect().height > splashScreen.clientHeight - 24) {
      px -= 1;
      splashVerseText.style.fontSize = px + 'px';
    }
  };
  window.addEventListener('resize', fitSplash);

  // Render verse onto splash card with smooth entrance animation
  const renderVerse = (verse) => {
    currentVerse = {
      text: cleanVerseText(verse.text),
      reference: verse.reference.trim(),
      version: 'KJV'
    };

    if (splashVerseText) {
      splashVerseText.textContent = `“${currentVerse.text}”`;
    }
    if (splashRefText) {
      splashRefText.textContent = `${currentVerse.reference} (KJV)`;
    }
    if (splashLoader) splashLoader.style.display = 'none';
    if (splashScriptureContent) {
      splashScriptureContent.style.display = 'block';
      splashScriptureContent.style.opacity = '0';
      splashScriptureContent.style.transform = 'translateY(8px)';
      splashScriptureContent.style.transition = 'all 0.35s ease-out';
      requestAnimationFrame(() => {
        splashScriptureContent.style.opacity = '1';
        splashScriptureContent.style.transform = 'translateY(0)';
        fitSplash();
      });
    }
  };



  // Helper to fetch KJV text for a given scripture reference from Bible API
  const fetchKjvByReference = async (ref, signal) => {
    const formattedRef = encodeURIComponent(ref.trim());
    const apiUrl = `https://bible-api.com/${formattedRef}?translation=kjv`;
    const res = await fetch(apiUrl, { signal, headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error(`Bible-API HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.text) {
      return {
        text: data.text,
        reference: data.reference || ref,
        version: 'KJV'
      };
    }
    throw new Error('Invalid KJV data received');
  };

  // Fetch verse dynamically via King James Version Bible API
  const fetchBibleVerse = async (order = 'daily') => {
    if (splashLoader && splashScriptureContent) {
      splashLoader.style.display = 'flex';
      splashScriptureContent.style.display = 'none';
    }

    if (isSpeaking && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      updateSpeechButton();
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    // Determine target scripture reference
    const now = new Date();
    const dayIndex = (now.getDate() + now.getMonth() * 31) % KJV_DEVOTIONALS.length;
    const defaultDevotional = order === 'daily'
      ? KJV_DEVOTIONALS[dayIndex]
      : KJV_DEVOTIONALS[Math.floor(Math.random() * KJV_DEVOTIONALS.length)];

    let targetRef = defaultDevotional.reference;

    try {
      if (order === 'daily') {
        // Attempt to check if today's global Verse of the Day reference is available
        try {
          const votdRes = await fetch('https://beta.ourmanna.com/api/v1/get/?format=json&order=daily', {
            signal: controller.signal,
            headers: { 'Accept': 'application/json' }
          });
          if (votdRes.ok) {
            const votdData = await votdRes.json();
            if (votdData?.verse?.details?.reference) {
              targetRef = votdData.verse.details.reference;
            }
          }
        } catch (e) {
          // If OurManna fails, targetRef retains today's calendar reference
        }
      }

      // Fetch authentic King James Version (KJV) text
      const kjvVerse = await fetchKjvByReference(targetRef, controller.signal);
      clearTimeout(timeoutId);
      renderVerse(kjvVerse);
    } catch (err) {
      clearTimeout(timeoutId);
      // Seamlessly render our authentic King James Version devotional
      renderVerse(defaultDevotional);
    }
  };

  // Speech reader button UI update
  const updateSpeechButton = () => {
    if (!splashListenBtn) return;
    if (isSpeaking) {
      splashListenBtn.classList.add('active');
      splashListenBtn.innerHTML = '<i class="fa-solid fa-circle-stop text-gold"></i> <span>Stop</span>';
    } else {
      splashListenBtn.classList.remove('active');
      splashListenBtn.innerHTML = '<i class="fa-solid fa-volume-high text-gold"></i> <span>Listen</span>';
    }
  };

  // Listen / Read aloud audio in KJV
  if (splashListenBtn) {
    splashListenBtn.addEventListener('click', () => {
      if (!('speechSynthesis' in window)) {
        showToast('Speech audio narration is not available in this browser.', 'error');
        return;
      }

      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        isSpeaking = false;
        updateSpeechButton();
        return;
      }

      if (!currentVerse.text) return;

      const utterance = new SpeechSynthesisUtterance(
        `Today's scripture from Saved by Grace Church, King James Version. ${currentVerse.text}. From ${currentVerse.reference}.`
      );
      utterance.rate = 0.90;
      utterance.pitch = 1.0;

      utterance.onend = () => {
        isSpeaking = false;
        updateSpeechButton();
      };
      utterance.onerror = () => {
        isSpeaking = false;
        updateSpeechButton();
      };

      isSpeaking = true;
      updateSpeechButton();
      window.speechSynthesis.speak(utterance);
    });
  }

  // Copy verse to clipboard in KJV
  if (splashCopyBtn) {
    splashCopyBtn.addEventListener('click', async () => {
      if (!currentVerse.text) return;
      const shareText = `“${currentVerse.text}” — ${currentVerse.reference} (KJV)\nSaved by Grace Church`;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareText);
        } else {
          const tempArea = document.createElement('textarea');
          tempArea.value = shareText;
          document.body.appendChild(tempArea);
          tempArea.select();
          document.execCommand('copy');
          document.body.removeChild(tempArea);
        }

        const btnText = splashCopyBtn.querySelector('span');
        if (btnText) {
          const orig = btnText.textContent;
          btnText.textContent = 'Copied!';
          setTimeout(() => {
            btnText.textContent = orig;
          }, 2000);
        }
        showToast('King James Bible verse copied to clipboard! Share the Word.', 'success');
      } catch (e) {
        showToast('Unable to copy automatically.', 'error');
      }
    });
  }

  // Share verse via Web Share API or WhatsApp
  if (splashShareBtn) {
    splashShareBtn.addEventListener('click', async () => {
      if (!currentVerse.text) return;
      const shareData = {
        title: "Daily Bible Verse (KJV) - Saved by Grace Church",
        text: `“${currentVerse.text}” — ${currentVerse.reference} (KJV)\nSaved by Grace Church`,
        url: window.location.href
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (err) {
          // Share was cancelled by user
        }
      } else {
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareData.text + '\n' + shareData.url)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }
    });
  }

  // Download the verse as a shareable image
  const splashImageBtn = document.getElementById('splashImageBtn');

  const makeVerseImage = async () => {
    try {
      await Promise.all([
        document.fonts.load('700 40px Cinzel'),
        document.fonts.load('italic 400 60px "Playfair Display"'),
        document.fonts.load('600 24px "Plus Jakarta Sans"')
      ]);
    } catch (e) { }

    const logo = await new Promise(res => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = (typeof LOGO_DATA !== 'undefined') ? LOGO_DATA : 'images/sgc-logo.png';
    });

    const W = 1080, H = 1350, GOLD = cssVar('--gold-500', '#d4af37'), GOLD_L = cssVar('--gold-400', '#ecd068'), GOLD_RGB = cssVar('--gold-rgb', '212,175,55');
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';

    // Background
    const bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, cssVar('--navy-850', '#0f203c'));
    bg.addColorStop(1, cssVar('--navy-950', '#070e19'));
    x.fillStyle = bg; x.fillRect(0, 0, W, H);

    const glow = x.createRadialGradient(W / 2, 520, 50, W / 2, 520, 750);
    glow.addColorStop(0, 'rgba(' + GOLD_RGB + ',0.20)');
    glow.addColorStop(1, 'rgba(' + GOLD_RGB + ',0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);

    // Gold frame
    x.strokeStyle = 'rgba(' + GOLD_RGB + ',0.55)';
    x.lineWidth = 3;
    x.strokeRect(40, 40, W - 80, H - 80);

    // Logo
    const logoSize = 150, logoY = 110;
    x.save();
    x.beginPath();
    x.arc(W / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    x.closePath();
    x.fillStyle = cssVar('--navy-900', '#0a192f'); x.fill();
    x.clip();
    if (logo) x.drawImage(logo, W / 2 - logoSize / 2 + 8, logoY + 8, logoSize - 16, logoSize - 16);
    x.restore();
    x.beginPath();
    x.arc(W / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    x.strokeStyle = GOLD_L; x.lineWidth = 4; x.stroke();

    // Church title (white + gold)
    x.font = '700 44px Cinzel, Georgia, serif';
    if ('letterSpacing' in x) x.letterSpacing = '5px';
    const t1 = 'SAVED BY GRACE ', t2 = 'CHURCH';
    const w1 = x.measureText(t1).width, w2 = x.measureText(t2).width;
    const startX = (W - (w1 + w2)) / 2;
    x.textAlign = 'left';
    x.fillStyle = '#ffffff'; x.fillText(t1, startX, 340);
    x.fillStyle = GOLD_L; x.fillText(t2, startX + w1, 340);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    x.textAlign = 'center';

    // Motto
    x.font = '700 26px "Times New Roman", Times, serif';
    x.fillStyle = '#ffffff';
    x.fillText('“ Where People are Saved, Live and Grow by God\'s Grace ”', W / 2, 395);

    // Date badge
    const dateText = ('Daily Scripture • ' + (splashDate ? splashDate.textContent : '')).toUpperCase();
    x.font = '700 24px "Plus Jakarta Sans", sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = '2px';
    const bw = x.measureText(dateText).width + 80, bh = 62, bx = (W - bw) / 2, by = 440, r = bh / 2;
    x.beginPath();
    x.moveTo(bx + r, by);
    x.arcTo(bx + bw, by, bx + bw, by + bh, r);
    x.arcTo(bx + bw, by + bh, bx, by + bh, r);
    x.arcTo(bx, by + bh, bx, by, r);
    x.arcTo(bx, by, bx + bw, by, r);
    x.closePath();
    x.fillStyle = 'rgba(' + GOLD_RGB + ',0.12)'; x.fill();
    x.strokeStyle = 'rgba(' + GOLD_RGB + ',0.45)'; x.lineWidth = 2; x.stroke(); x.stroke();
    x.fillStyle = GOLD_L;
    x.fillText(dateText, W / 2, by + 40);
    if ('letterSpacing' in x) x.letterSpacing = '0px';

    // Divider line
    x.fillStyle = 'rgba(255,255,255,0.10)';
    x.fillRect(100, 560, W - 200, 2);

    // Quote mark
    x.font = '400 150px "Playfair Display", Georgia, serif';
    x.fillStyle = 'rgba(' + GOLD_RGB + ',0.75)';
    x.fillText('“', W / 2, 700);

    // Verse text: shrinks automatically so long verses still fit
    const verse = `“${currentVerse.text}”`;
    const maxW = W - 220, top = 770, bottom = 1130;
    const wrap = (text) => {
      const lines = []; let line = '';
      text.split(' ').forEach(word => {
        const t = line ? line + ' ' + word : word;
        if (x.measureText(t).width > maxW && line) { lines.push(line); line = word; } else line = t;
      });
      lines.push(line);
      return lines;
    };
    let size = 64, lines, lh;
    for (; size >= 30; size -= 2) {
      x.font = `italic 400 ${size}px "Playfair Display", Georgia, serif`;
      lines = wrap(verse);
      lh = size * 1.45;
      if (lines.length * lh <= bottom - top) break;
    }
    x.fillStyle = '#fffdfa';
    const blockH = lines.length * lh;
    let y = top + ((bottom - top) - blockH) / 2 + size;
    lines.forEach(l => { x.fillText(l, W / 2, y); y += lh; });

    // Reference with small cross
    const refText = `${currentVerse.reference} (KJV)`.toUpperCase();
    x.font = '700 38px Cinzel, Georgia, serif';
    if ('letterSpacing' in x) x.letterSpacing = '2px';
    const rw = x.measureText(refText).width;
    const refX = W / 2 + 22, refY = 1200;
    x.fillStyle = GOLD_L;
    x.fillText(refText, refX, refY);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    const cx = refX - rw / 2 - 28, cy = refY - 16;
    x.fillRect(cx - 3, cy - 18, 6, 36);
    x.fillRect(cx - 12, cy - 8, 24, 6);

    // Footer
    x.font = '600 22px "Plus Jakarta Sans", sans-serif';
    x.fillStyle = '#94a3b8';
    x.fillText('Saved by Grace Church  •  L. Abellar St., Pasil, Cebu City', W / 2, 1258);

    // Website
    x.font = '700 26px "Plus Jakarta Sans", sans-serif';
    x.fillStyle = GOLD_L;
    x.fillText('savedbygracepasil.com', W / 2, 1294);

    return new Promise(res => c.toBlob(res, 'image/png'));
  };

  if (splashImageBtn) {
    splashImageBtn.addEventListener('click', async () => {
      if (!currentVerse.text) return;
      const original = splashImageBtn.innerHTML;
      splashImageBtn.disabled = true;
      splashImageBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Preparing...</span>';

      try {
        const blob = await makeVerseImage();
        const name = 'bible-verse-' + currentVerse.reference.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        showToast('Verse image saved! Share it on social media.', 'success');
      } catch (err) {
        showToast('Could not create the image. Please try again.', 'error');
      }

      splashImageBtn.disabled = false;
      splashImageBtn.innerHTML = original;
    });
  }

  // Inspire Me / Random KJV Verse button
  if (splashNewVerseBtn) {
    splashNewVerseBtn.addEventListener('click', () => {
      const icon = splashNewVerseBtn.querySelector('i');
      if (icon) icon.classList.add('fa-spin');
      fetchBibleVerse('random').finally(() => {
        if (icon) icon.classList.remove('fa-spin');
      });
    });
  }

  // Close / Dismiss Splash Page
  const closeSplash = () => {
    if (!splashScreen) return;

    if (splashRememberCheck && splashRememberCheck.checked) {
      try {
        localStorage.setItem(STORAGE_KEY, getTodayDateKey());
      } catch (e) { }
    }

    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      updateSpeechButton();
    }

    splashScreen.classList.add('hidden');
    splashScreen.classList.remove('show-forced');
    document.body.classList.remove('splash-active');

    // NEW: show announcements after the daily verse
    if (window.sgcShowAnnouncements) setTimeout(window.sgcShowAnnouncements, 450);
  };

  // Open Splash Page
  const openSplash = () => {
    if (!splashScreen) return;
    document.documentElement.classList.remove('splash-already-dismissed');
    splashScreen.classList.remove('hidden');
    splashScreen.classList.add('show-forced');
    document.body.classList.add('splash-active');
    fitSplash();

    if (!currentVerse.text) {
      fetchBibleVerse('daily');
    }
  };

  if (splashSkipBtn) splashSkipBtn.addEventListener('click', closeSplash);
  if (splashEnterBtn) splashEnterBtn.addEventListener('click', closeSplash);

  // Close when clicking directly on the backdrop outside the card
  if (splashScreen) {
    splashScreen.addEventListener('click', (e) => {
      if (e.target === splashScreen) {
        closeSplash();
      }
    });
  }

  // Close when pressing Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && splashScreen && !splashScreen.classList.contains('hidden')) {
      closeSplash();
    }
  });

  // Attach open triggers (Navbar, Top Bar, Mobile Menu)
  openSplashTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSplash();
    });
  });

  // Startup initialization
  const isDismissedToday = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === getTodayDateKey();
    } catch (e) {
      return false;
    }
  })();

  if (window.__sgcSplashEarlyClosed) {
    // the visitor already pressed Skip / Enter before this script finished loading
    if (splashScreen) splashScreen.classList.add('hidden');
    document.body.classList.remove('splash-active');
    setTimeout(() => window.sgcShowAnnouncements && window.sgcShowAnnouncements(), 450);
  } else if (isDismissedToday) {
    if (splashScreen) splashScreen.classList.add('hidden');
    document.body.classList.remove('splash-active');
    // NEW:
    setTimeout(() => window.sgcShowAnnouncements && window.sgcShowAnnouncements(), 700);
  } else {
    if (splashScreen) {
      splashScreen.classList.remove('hidden');
      document.body.classList.add('splash-active');
      fetchBibleVerse('daily');
    }
  }

  /* ==========================================================================
    17b. ANNOUNCEMENTS FLASH PAGE (shows after the daily verse splash)
    ========================================================================== */
  const announceScreen = document.getElementById('announceScreen');

  if (announceScreen && typeof ANNOUNCEMENTS !== 'undefined') {
    const stage = document.getElementById('announceStage');
    const dotsEl = document.getElementById('announceDots');
    const prevBtn = document.getElementById('announcePrev');
    const nextBtn = document.getElementById('announceNext');
    const progress = document.getElementById('announceProgress');
    const remember = document.getElementById('announceRememberCheck');
    const card = announceScreen.querySelector('.announce-card');
    const KEY = 'sgc_announce_dismissed';

    // Local date (not UTC), so it flips at midnight in the Philippines
    const localDateKey = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const today = localDateKey();
    const active = ANNOUNCEMENTS.filter(a => (!a.start || a.start <= today) && (!a.end || a.end >= today));
    const signature = today + '|' + active.map(a => a.id).join(',');
    const icons = { Event: 'fa-calendar-days', Service: 'fa-church', Prayer: 'fa-hands-praying', Youth: 'fa-users', Notice: 'fa-bullhorn' };
    const escA = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let index = 0;
    let shownThisVisit = false;

    // Build slides + dots
    stage.innerHTML = active.map((a, i) => `
      <article class="announce-slide${i === 0 ? ' active' : ''}">
        <div class="announce-media${a.image ? '' : ' no-image'}">
          ${a.image
        ? `<img src="${escA(a.image)}" alt="${escA(a.title)}" onerror="this.parentNode.classList.add('no-image');this.outerHTML='<i class=&quot;fa-solid fa-bullhorn&quot;></i>'">`
        : `<i class="fa-solid ${icons[a.category] || icons.Notice}"></i>`}
        </div>
        <span class="announce-cat">${escA(a.category || 'Notice')}</span>
        <h4 class="announce-title">${escA(a.title)}</h4>
        <div class="announce-meta">
          ${a.date ? `<span><i class="fa-regular fa-calendar"></i> ${escA(a.date)}</span>` : ''}
          ${a.place ? `<span><i class="fa-solid fa-location-dot"></i> ${escA(a.place)}</span>` : ''}
        </div>
        <p class="announce-text">${escA(a.text || '')}</p>
        ${a.link ? `<a href="${escA(a.link)}" class="btn btn-outline-gold btn-sm announce-link">${escA(a.linkText || 'Learn More')}</a>` : ''}
      </article>`).join('');

    dotsEl.innerHTML = active.map((a, i) =>
      `<button type="button" class="announce-dot${i === 0 ? ' active' : ''}" data-i="${i}" aria-label="Announcement ${i + 1}"></button>`).join('');

    const slides = Array.from(stage.children);
    const dots = Array.from(dotsEl.children);
    card.classList.toggle('is-single', active.length <= 1);

    // Keep the stage tall enough for the biggest slide
    const fitStage = () => {
      stage.style.minHeight = '';
      const tallest = Math.max(0, ...slides.map(s => { const was = s.className; s.style.position = 'relative'; const h = s.offsetHeight; s.style.position = ''; return h; }));
      if (tallest) stage.style.minHeight = tallest + 'px';
    };

    stage.querySelectorAll('img').forEach(im => im.addEventListener('load', fitStage));
    window.addEventListener('resize', fitStage);

    const restartProgress = () => {
      progress.classList.remove('run');
      void progress.offsetWidth;                 // restart the animation
      if (active.length > 1) progress.classList.add('run');
    };

    const go = (i) => {
      if (!slides.length) return;
      const next = (i + slides.length) % slides.length;
      slides[index].classList.remove('active');
      slides[index].classList.add('leaving');
      const old = slides[index];
      setTimeout(() => old.classList.remove('leaving'), 500);
      index = next;
      slides[index].classList.add('active');
      dots.forEach((d, n) => d.classList.toggle('active', n === index));
      restartProgress();
    };

    progress.addEventListener('animationend', () => go(index + 1));  // auto-advance
    prevBtn.addEventListener('click', () => go(index - 1));
    nextBtn.addEventListener('click', () => go(index + 1));
    dotsEl.addEventListener('click', (e) => {
      const d = e.target.closest('.announce-dot');
      if (d) go(Number(d.dataset.i));
    });

    const openAnnounce = () => {
      announceScreen.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      fitStage();
      go(0);
    };

    const closeAnnounce = () => {
      if (remember && remember.checked) {
        try { localStorage.setItem(KEY, signature); } catch (e) { }
      }
      announceScreen.classList.add('hidden');
      progress.classList.remove('run');
      document.body.style.overflow = '';
    };

    // Called automatically after the daily verse splash closes (once per visit)
    window.sgcShowAnnouncements = () => {
      if (shownThisVisit || !active.length) return;
      shownThisVisit = true;
      try { if (localStorage.getItem(KEY) === signature) return; } catch (e) { }
      openAnnounce();
    };

    // Manual buttons (optional): any element with class "open-announce-btn"
    document.querySelectorAll('.open-announce-btn').forEach(btn => {
      btn.addEventListener('click', (e) => { e.preventDefault(); closeMobileNav(); shownThisVisit = true; openAnnounce(); });
    });

    document.getElementById('announceClose').addEventListener('click', closeAnnounce);
    announceScreen.addEventListener('click', (e) => { if (e.target === announceScreen) closeAnnounce(); });
    announceScreen.querySelectorAll('.announce-link').forEach(l => l.addEventListener('click', closeAnnounce));
    window.addEventListener('keydown', (e) => {
      if (announceScreen.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeAnnounce();
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    });
    window.addEventListener('resize', () => { if (!announceScreen.classList.contains('hidden')) fitStage(); });
  }

  /* ==========================================================================
     18. CHURCH MEMBERS MODAL
     ========================================================================== */
  const membersModal = document.getElementById('membersModal');
  const membersModalClose = document.getElementById('membersModalClose');

  const openMembersModal = () => {
    if (!membersModal) return;

    // Shuffle only when the modal is actually opening
    if (!membersModal.classList.contains('active')) {
      shuffleMemberCards();
      buildMemberMarquee(shuffleArray(marqueeOriginals));
    }

    membersModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeMembersModal = () => {
    if (!membersModal) return;
    membersModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.open-members-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openMembersModal();
    });
  });

  if (membersModalClose) membersModalClose.addEventListener('click', closeMembersModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && membersModal && membersModal.classList.contains('active')) {
      closeMembersModal();
    }
  });

  /* ==========================================================================
    19. CHURCH HISTORY MODAL
    ========================================================================== */
  const historyModal = document.getElementById('historyModal');
  const historyModalClose = document.getElementById('historyModalClose');

  const openHistoryModal = () => {
    if (!historyModal) return;
    historyModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeHistoryModal = () => {
    if (!historyModal) return;
    historyModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.open-history-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openHistoryModal();
    });
  });

  if (historyModalClose) historyModalClose.addEventListener('click', closeHistoryModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && historyModal && historyModal.classList.contains('active')) {
      closeHistoryModal();
    }
  });

  /* ==========================================================================
     19b. MOTTO & FIVE E'S MODALS
     ========================================================================== */
  const setupSimpleModal = (modalId, closeId, openSelector) => {
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeId);
    if (!modal) return;

    const open = () => {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    document.querySelectorAll(openSelector).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        open();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) close();
    });
  };

  setupSimpleModal('mottoModal', 'mottoModalClose', '.open-motto-btn');
  setupSimpleModal('fiveEsModal', 'fiveEsModalClose', '.open-fivees-btn');
  setupSimpleModal('ministryTeamsModal', 'ministryTeamsModalClose', '.open-ministry-teams-btn');

  /* ==========================================================================
     19c. MEMBER MINISTRIES
     Small ministry badges on each carousel photo (hidden on hover) and a
     "Ministries Involved" list under the life verse in the members modal.
     ========================================================================== */
  // The six ministries: label + icon. Colors are in style.css (.min-<key>)
  const MINISTRIES = {
    discipleship: { label: 'Discipleship Ministry', icon: 'fa-book-open' },
    prayer: { label: 'Prayer & Care Ministry', icon: 'fa-hands-praying' },
    evangelism: { label: 'Evangelism Ministry', icon: 'fa-bullhorn' },
    visitation: { label: 'Visitation Ministry', icon: 'fa-house-user' },
    worship: { label: 'Worship Ministry', icon: 'fa-music' },
    lol: { label: 'Labor of Love (LOL) Ministry', icon: 'fa-hand-holding-heart' }
  };

  // WHO SERVES WHERE: edit this list. The name must match the member's name exactly.
  // Use one or more of: discipleship, prayer, evangelism, visitation, worship, lol
  // (A member with an empty list [] shows no badges.)
  // NOTE: these are SAMPLE assignments. Replace them with the real ones.
  // ministry teams input
  const MEMBER_MINISTRIES = {
    'Shiloh Tatoy': [],
    'Lorimer Nuena': [],
    'Ivy Mae Cabaral': ['lol'],
    'Norman Vincent Digamos': ['worship', 'lol'],
    'Noemi Gomez': [],
    'Liezl Tatoy': [],
    'Serelyn Nuena': [],
    'Romeo Gomez': ['discipleship'],
    'Blezzy Grace Gomez': [],
    'Roselyn Amodia': [],
    'Maria Morena Nacario': [],
    'Marita Ramos': [],
    'Ellen Cabaral': [],
    'Elijah Nevaeh Cabaral': [],
    'Danniella Faith Cabaral': [],
    'Belteshazzar Cabaral': []
  };

  // TEAM LEADERS: one name per ministry, spelled exactly like the member's name.
  // Leave '' if a team has no leader yet. A leader gets that team's badge automatically.
  // NOTE: these are SAMPLE leaders. Replace them with the real ones.
  const MINISTRY_LEADERS = {
    discipleship: 'Romeo Gomez',
    prayer: '',
    evangelism: '',
    visitation: '',
    worship: '',
    lol: 'Norman Vincent Digamos'
  };

  const isLeader = (name, key) => MINISTRY_LEADERS[key] === name;

  // Member's own list, plus any team they lead
  const ministriesOf = (name) => Object.keys(MINISTRIES).filter(k =>
    isLeader(name, k) || (MEMBER_MINISTRIES[name] || []).includes(k));

  // Carousel: add badges to the original items (the carousel clones them, badges included)
  document.querySelectorAll('#memberMarqueeTrack .marquee-item').forEach(item => {
    const name = (item.querySelector('.marquee-name')?.textContent || '').trim();
    const keys = ministriesOf(name);
    if (!keys.length) return;

    const badges = document.createElement('div');
    badges.className = 'marquee-badges';
    badges.setAttribute('aria-hidden', 'true');
    badges.innerHTML = keys.map(k =>
      `<span class="min-badge min-${k}${isLeader(name, k) ? ' is-leader' : ''}"><i class="fa-solid ${MINISTRIES[k].icon}"></i></span>`).join('');
    item.appendChild(badges);
  });

  // Members modal: "Ministries Involved" below the life verse
  document.querySelectorAll('#membersModal .team-member').forEach(card => {
    const name = (card.querySelector('.team-name')?.textContent || '').trim();
    const keys = ministriesOf(name);
    const info = card.querySelector('.team-info');
    if (!keys.length || !info) return;

    const box = document.createElement('div');
    box.className = 'team-ministries';
    box.innerHTML = `<strong>Ministries Involved:</strong>
      <div class="team-ministry-list">${keys.map(k =>
      `<span class="team-ministry-chip min-${k}"><i class="fa-solid ${MINISTRIES[k].icon}"></i> ${MINISTRIES[k].label}</span>`).join('')}</div>`;
    info.appendChild(box);
  });

  /* ==========================================================================
   19d. MINISTRY LEGEND -> 3D INFINITE CAROUSEL
   Reads the existing <ul class="ministry-legend">, builds a rotating 3D ring of
   icons, and opens a copy of the matching .team-card when an icon is chosen.
   ========================================================================== */
  (() => {
    const legend = document.querySelector('.ministry-legend');
    const lis = legend ? Array.from(legend.querySelectorAll('li')) : [];
    if (lis.length < 2) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = window.matchMedia('(hover: hover)');
    const lite = document.documentElement.classList.contains('lite-mode');
    const mod = (a, b) => ((a % b) + b) % b;
    const attr = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    /* ---------- data from the existing legend ---------- */
    const data = lis.map(li => {
      const minClass = Array.from(li.classList).find(c => c.startsWith('min-')) || '';
      const key = minClass.slice(4);                               // e.g. "prayer"
      const src = key ? document.querySelector(`#ministryTeamsModal .team-card.team-${key}`) : null;
      const name = ((src && src.querySelector('h4') && src.querySelector('h4').textContent) || li.textContent)
        .replace(/\s+/g, ' ').trim();
      const icon = (li.querySelector('i') || {}).className || 'fa-solid fa-cross';
      return { key, minClass, name, icon };
    });

    /* ---------- build the stage ---------- */
    const stage = document.createElement('div');
    stage.className = 'legend3d';
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-roledescription', 'carousel');
    stage.setAttribute('aria-label', 'Church ministries. Choose an icon to read about that ministry.');
    stage.innerHTML = `
      <div class="legend3d-sparks" aria-hidden="true"></div>
         <h4 class="legend3d-title"><i class="fa-solid fa-hands-holding-circle" aria-hidden="true"></i> Ministry Teams</h4>
      <div class="legend3d-viewport">
        <div class="legend3d-ring">
          <span class="legend3d-floor" aria-hidden="true"></span>
          ${data.map((d, i) => `
            <button type="button" class="legend3d-item ${attr(d.minClass)}" data-i="${i}" aria-label="${attr(d.name)}">
              <span class="legend3d-halo"></span>
              <span class="legend3d-icon"><i class="${attr(d.icon)}" aria-hidden="true"></i></span>
            </button>`).join('')}
        </div>
      </div>
      <div class="legend3d-label" aria-hidden="true"><span></span></div>
      <p class="legend3d-hint" aria-hidden="true"></p>`;
    legend.after(stage);
    legend.classList.add('is-enhanced');

    const viewport = stage.querySelector('.legend3d-viewport');
    const ring = stage.querySelector('.legend3d-ring');
    const floor = stage.querySelector('.legend3d-floor');
    const items = Array.from(stage.querySelectorAll('.legend3d-item'));
    const label = stage.querySelector('.legend3d-label');
    const labelText = label.firstElementChild;
    stage.querySelector('.legend3d-hint').textContent = canHover.matches
      ? 'Hover to preview \u00b7 Click to open \u00b7 Drag to spin'
      : 'Tap to preview \u00b7 Tap again to open \u00b7 Swipe to spin';

    // light particles (skipped on lightweight in-app browsers)
    if (!lite && !reduce.matches) {
      const box = stage.querySelector('.legend3d-sparks');
      const count = isMobile ? 10 : 22;
      for (let k = 0; k < count; k++) {
        const s = document.createElement('span');
        s.className = 'legend3d-spark';
        s.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(30 + Math.random() * 65).toFixed(1)}%;` +
          `--s:${(2 + Math.random() * 3).toFixed(1)}px;--d:${(5 + Math.random() * 6).toFixed(1)}s;--delay:${(-Math.random() * 8).toFixed(1)}s`;
        box.appendChild(s);
      }
    }

    /* ---------- geometry (recomputed on resize, so any number of ministries fits) ---------- */
    const n = items.length;
    const step = 360 / n;
    const TILT = 8;         // camera looks slightly down on the ring
    const BASE = 0.22;        // items per second: one full lap is about 27 s with 6 ministries
    let R = 200, iconPx = 84, pxPerItem = 100;

    const layout = () => {
      const w = stage.clientWidth || 320;
      iconPx = w < 480 ? 56 : w < 720 ? 64 : 72;
      stage.style.setProperty('--l3-icon', iconPx + 'px');
      // never let neighbours touch: radius grows with the number of icons
      const minR = (iconPx * 1.45) / 2 / Math.tan(Math.PI / n);
      R = Math.max(minR, Math.min(w * 0.3, 150));
      pxPerItem = Math.max(50, (2 * Math.PI * R / n) * 0.7);

      const s = R * Math.sin(TILT * Math.PI / 180);
      const top = 46 + iconPx * 0.6 + s;                         // 46px of room for the name label
      viewport.style.height = Math.round(top + s + iconPx * 0.6 + 26) + 'px';
      viewport.style.perspective = Math.round(R * 4) + 'px';
      viewport.style.perspectiveOrigin = `50% ${Math.round(top)}px`;
      ring.style.top = top + 'px';
      ring.style.transform = `translateZ(${-R}px) rotateX(${-TILT}deg)`;

      const d = 2.15 * R;
      floor.style.cssText = `width:${d}px;height:${d}px;margin:${-d / 2}px 0 0 ${-d / 2}px;--fy:${Math.round(iconPx * 0.5 + 8)}px`;
    };

    /* ---------- state ---------- */
    let pos = 0, spd = 0, dir = 1;          // pos is in "items"; spd eases between 0 and +-BASE
    let snap = null;                        // when set, the ring eases to this position
    let dragging = false, selecting = false;
    let holdUntil = 0, coastUntil = 0;
    let hoverItem = null, focusItem = null, pickItem = null;
    let hoverTimer = 0, pickTimer = 0;
    let lastType = 'mouse', activeIdx = -1, shown = null;

    const wrap = (d) => mod(d + n / 2, n) - n / 2;   // shortest signed distance round the ring
    const current = () => (selecting ? null : (hoverItem || pickItem || focusItem));

    /* ---------- floating name label ---------- */
    const place = () => {
      if (!shown) return;
      const ir = shown.querySelector('.legend3d-icon').getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      const x = ir.left + ir.width / 2 - sr.left;
      const half = label.offsetWidth / 2 + 8;
      const cx = Math.max(half, Math.min(sr.width - half, x));
      label.style.left = cx + 'px';
      label.style.top = Math.max(ir.top - sr.top, label.offsetHeight + 18) + 'px';
      label.style.setProperty('--ax', (x - cx) + 'px');
    };

    const sync = () => {
      const cur = current();
      items.forEach(el => el.classList.toggle('is-hover', el === cur));
      if (cur === shown) return;
      shown = cur;
      if (cur) {
        labelText.textContent = data[+cur.dataset.i].name;
        label.style.setProperty('--lc', getComputedStyle(cur).getPropertyValue('--min-color').trim());
        label.classList.add('show');
        place();
      } else {
        label.classList.remove('show');
      }
    };

    /* ---------- per-frame drawing ---------- */
    const render = (time) => {
      const t = time / 1000;
      let nearest = 0, best = 99;
      items.forEach((el, i) => {
        const rel = wrap(i - pos);
        const a = rel * step;
        const f = (Math.cos(a * Math.PI / 180) + 1) / 2;         // 1 at the front, 0 at the back
        const bob = reduce.matches ? 0 : Math.sin(t * 1.8 + i * 1.3) * (5 + 4 * f);
        const scale = 0.72 + 0.28 * f + 0.2 * Math.pow(f, 4);    // front icon is the biggest
        const dim = 0.42 + 0.58 * Math.pow(f, 1.4);              // back icons are darker
        // the icon turns with the ring, then turns back (and un-tilts) so it always faces you
        el.style.transform =
          `rotateY(${a.toFixed(2)}deg) translateZ(${R.toFixed(1)}px) rotateY(${(-a).toFixed(2)}deg) ` +
          `rotateX(${TILT}deg) translateY(${bob.toFixed(2)}px) scale(${scale.toFixed(3)})`;
        el.style.setProperty('--dim', dim.toFixed(3));
        if (Math.abs(rel) < best) { best = Math.abs(rel); nearest = i; }
      });
      if (nearest !== activeIdx) {
        if (activeIdx >= 0) items[activeIdx].classList.remove('is-active');
        items[nearest].classList.add('is-active');                // re-triggers the spring bounce
        activeIdx = nearest;
      }
      place();
    };

    let frame = 0, last = 0;
    const tick = (time) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (time - last) / 1000 || 0);
      last = time;

      const hot = current() && time > coastUntil;
      const paused = hot || dragging || selecting || time < holdUntil;
      if (!paused) snap = null;

      // speed eases: quick stop when you interact, slow smooth restart afterwards,
      // and a smooth U-turn through zero when the direction changes
      const goal = paused || reduce.matches ? 0 : BASE * dir;
      spd += (goal - spd) * (1 - Math.exp(-dt * (paused ? 8 : 2.2)));
      if (!dragging) pos += spd * dt;
      if (snap !== null) pos += (snap - pos) * (1 - Math.exp(-dt * 7));

      render(time);
    };

    const setRunning = (on) => {
      if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting)).observe(stage);
    } else {
      setRunning(true);
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => { layout(); render(performance.now()); }).observe(stage);
    } else {
      window.addEventListener('resize', () => { layout(); render(performance.now()); });
    }
    layout();
    render(0);

    /* ---------- hover (mouse / pen) ---------- */
    stage.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const it = e.target.closest('.legend3d-item');
      if (!it) return;
      clearTimeout(hoverTimer);
      hoverItem = it;
      sync();
    });
    stage.addEventListener('pointerout', (e) => {
      if (e.pointerType === 'touch') return;
      const it = e.target.closest('.legend3d-item');
      if (!it || it.contains(e.relatedTarget)) return;
      clearTimeout(hoverTimer);
      // short grace period, so the pop-out animation can't make the label flicker
      hoverTimer = setTimeout(() => { hoverItem = null; holdUntil = performance.now() + 250; sync(); }, 120);
    });

    /* ---------- keyboard ---------- */
    stage.addEventListener('focusin', (e) => {
      const it = e.target.closest('.legend3d-item');
      if (it && it.matches(':focus-visible')) { focusItem = it; sync(); }
    });
    stage.addEventListener('focusout', () => { focusItem = null; sync(); });
    stage.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      holdUntil = performance.now() + 2500;
      snap = (snap === null ? Math.round(pos) : snap) + (e.key === 'ArrowRight' ? -1 : 1);
    });

    /* ---------- drag / swipe ---------- */
    let down = false, moved = false, startX = 0, startPos = 0, lastX = 0, lastT = 0, vel = 0;

    stage.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      lastType = e.pointerType || 'mouse';
      if (pickItem && !e.target.closest('.legend3d-item')) { pickItem = null; sync(); }
      down = true; moved = false;
      startX = lastX = e.clientX;
      startPos = pos;
      vel = 0;
      lastT = performance.now();
    });

    stage.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true; dragging = true; snap = null;
        pickItem = null; hoverItem = null; sync();
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture(e.pointerId); } catch (err) { }
      }
      if (!moved) return;
      pos = startPos - dx / pxPerItem;              // drag right: the left icon comes to the front
      const now = performance.now();
      const inst = -((e.clientX - lastX) / pxPerItem) / Math.max((now - lastT) / 1000, 0.008);
      vel = 0.75 * vel + 0.25 * inst;
      lastX = e.clientX; lastT = now;
    });

    const endDrag = () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      const v = Math.max(-2.2, Math.min(2.2, vel));
      if (Math.abs(v) > 0.25) {                     // a flick spins on, then settles into the new direction
        dir = Math.sign(v);
        spd = v;
        coastUntil = performance.now() + 900;
      } else {
        holdUntil = performance.now() + 400;
      }
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    /* ---------- click / tap ---------- */
    stage.addEventListener('click', (e) => {         // a drag also ends in a click: ignore it
      if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; }
    }, true);

    stage.addEventListener('click', (e) => {
      const it = e.target.closest('.legend3d-item');
      if (!it || selecting) return;
      const byKeyboard = e.detail === 0;
      const touch = !byKeyboard && (lastType === 'touch' || !canHover.matches);
      if (touch && pickItem !== it) {
        // first tap: bring it to the front and show its name
        pickItem = it;
        snap = pos + wrap(+it.dataset.i - pos);
        clearTimeout(pickTimer);
        pickTimer = setTimeout(() => { pickItem = null; holdUntil = performance.now() + 300; sync(); }, 4000);
        sync();
        return;
      }
      openMinistry(it);
    });

    /* ---------- selecting a ministry ---------- */
    const finishSelect = (it) => {
      selecting = false;
      snap = null;
      pickItem = null;
      holdUntil = performance.now() + 400;
      if (it) it.classList.remove('is-selected');
      sync();
    };

    const openMinistry = (it) => {
      selecting = true;
      clearTimeout(pickTimer);
      snap = pos + wrap(+it.dataset.i - pos);       // turn it to the front
      it.classList.add('is-selected');              // enlarge + glow + move toward the viewer
      sync();
      setTimeout(() => openCard(it), reduce.matches ? 0 : 800);
    };

    /* ---------- ministry card popup (a clone of the original .team-card) ---------- */
    let modal = null, cardHost = null, closeBtn = null, openFrom = null, closing = false;

    const buildModal = () => {
      modal = document.createElement('div');
      modal.className = 'legend-modal';
      modal.hidden = true;
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="legend-modal-stage">
          <button type="button" class="legend-modal-close" aria-label="Close ministry card">&times;</button>
          <div class="legend-modal-card"></div>
        </div>`;
      document.body.appendChild(modal);
      cardHost = modal.querySelector('.legend-modal-card');
      closeBtn = modal.querySelector('.legend-modal-close');
      closeBtn.addEventListener('click', () => closeCard());
      modal.addEventListener('click', (e) => { if (e.target === modal) closeCard(); });
      // a member photo: close this popup, then open the members modal on that person
      cardHost.addEventListener('click', (e) => {
        const m = e.target.closest('.legend-member');
        if (!m) return;
        openMemberFromCarousel(m);   // starts the fly-in from this photo (defined in section 21)
        closeCard(true);             // popup disappears at once so the members modal is visible
      });
    };

    const iconCenter = (it) => {
      const r = it.querySelector('.legend3d-icon').getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    // small clickable member photos for one ministry (from MEMBER_MINISTRIES)
    const buildMemberRow = (key) => {
      const names = Object.keys(MEMBER_MINISTRIES).filter(nm => (MEMBER_MINISTRIES[nm] || []).includes(key));
      const people = names.map(nm => {
        const card = Array.from(document.querySelectorAll('#membersModal .team-member'))
          .find(c => (c.querySelector('.team-name')?.textContent || '').trim() === nm);
        const img = card && card.querySelector('.team-photo');
        return img ? { name: nm, src: img.getAttribute('src') } : null;
      }).filter(Boolean);
      if (!people.length) return null;

      const row = document.createElement('div');
      row.className = 'legend-members';
      row.innerHTML = `<span class="legend-members-title">Serving in this ministry</span>
        <div class="legend-members-list">${people.map(p => `
          <button type="button" class="legend-member" data-name="${attr(p.name)}" aria-label="View ${attr(p.name)} in church members">
            <img src="${attr(p.src)}" alt="" class="marquee-photo">
            <span class="marquee-name">${attr(p.name)}</span>
          </button>`).join('')}</div>`;
      return row;
    };

    const openCard = (it) => {
      const d = data[+it.dataset.i];
      const src = d.key && document.querySelector(`#ministryTeamsModal .team-card.team-${d.key}`);
      if (!src) {                                    // no matching card: use the existing teams popup
        const teamsBtn = document.querySelector('.open-ministry-teams-btn');
        if (teamsBtn) teamsBtn.click();
        finishSelect(it);
        return;
      }
      if (!modal) buildModal();
      const clone = src.cloneNode(true);             // original card stays untouched
      const memberRow = buildMemberRow(d.key);
      if (memberRow) clone.querySelector('.team-card-body').appendChild(memberRow);
      cardHost.replaceChildren(clone);
      modal.setAttribute('aria-label', d.name);
      openFrom = it;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      void modal.offsetWidth;
      modal.classList.add('is-open');
      closeBtn.focus({ preventScroll: true });
      if (reduce.matches) return;

      // the card flies out of the icon
      const c = iconCenter(it);
      const r = cardHost.getBoundingClientRect();
      const dx = c.x - (r.left + r.width / 2);
      const dy = c.y - (r.top + r.height / 2);
      cardHost.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(-12deg)`, opacity: 0 },
        { transform: 'translate(0, 0) scale(1.05) rotate(1deg)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 }
      ], { duration: 700, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' });
    };

    const closeCard = async (quick) => {
      if (!modal || modal.hidden || closing) return;
      closing = true;
      modal.classList.remove('is-open');
      if (!quick && !reduce.matches && openFrom) {
        // ...and flies back into the icon
        const c = iconCenter(openFrom);
        const r = cardHost.getBoundingClientRect();
        const dx = c.x - (r.left + r.width / 2);
        const dy = c.y - (r.top + r.height / 2);
        try {
          await cardHost.animate([
            { transform: 'none', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.1) rotate(10deg)`, opacity: 0 }
          ], { duration: 480, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)', fill: 'forwards' }).finished;
        } catch (err) { }
      }
      modal.hidden = true;
      cardHost.getAnimations().forEach(a => a.cancel());
      cardHost.replaceChildren();
      document.body.style.overflow = '';
      const it = openFrom;
      openFrom = null;
      closing = false;
      finishSelect(it);
      if (it) it.focus({ preventScroll: true });
    };

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.hidden) closeCard();
    });
  })();

  /* ==========================================================================
     20. MEMBERS INFINITE PHOTO CAROUSEL
     ========================================================================== */
  const memberMarquee = document.getElementById('memberMarquee');
  const memberMarqueeTrack = document.getElementById('memberMarqueeTrack');

  // Keep the original (un-cloned) items so the carousel can be rebuilt in any order
  const marqueeOriginals = memberMarqueeTrack ? Array.from(memberMarqueeTrack.children) : [];

  // Fisher-Yates shuffle (returns a new array)
  const shuffleArray = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Shuffle the member cards inside the modal
  const shuffleMemberCards = () => {
    const grid = document.querySelector('#membersModal .team-grid');
    if (!grid) return;
    shuffleArray(Array.from(grid.children)).forEach(card => grid.appendChild(card));
  };

  // Build (or rebuild) the carousel in the given order
  const buildMemberMarquee = (order = marqueeOriginals) => {
    if (!memberMarquee || !memberMarqueeTrack || !order.length) return;

    memberMarqueeTrack.innerHTML = '';
    order.forEach(el => memberMarqueeTrack.appendChild(el.cloneNode(true)));

    const items = Array.from(memberMarqueeTrack.children);
    const itemWidth = items[0].offsetWidth +
      parseFloat(getComputedStyle(items[0]).marginRight || 0);

    // Repeat the members until one set is wider than the screen
    const target = Math.max(window.innerWidth, memberMarquee.offsetWidth) + itemWidth;
    const repeats = Math.max(1, Math.ceil(target / (itemWidth * items.length)));

    for (let r = 1; r < repeats; r++) {
      items.forEach(el => memberMarqueeTrack.appendChild(el.cloneNode(true)));
    }

    // Duplicate the whole set once so the -50% loop is seamless
    const oneSet = Array.from(memberMarqueeTrack.children);
    oneSet.forEach(el => {
      const clone = el.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      memberMarqueeTrack.appendChild(clone);
    });

    // Constant speed (about 45px per second)
    const setWidth = itemWidth * oneSet.length;
    memberMarqueeTrack.style.setProperty('--marquee-duration', `${Math.round(setWidth / 45)}s`);
  };

  buildMemberMarquee(shuffleArray(marqueeOriginals));
  shuffleMemberCards(); // also shuffles the members list in the modal on page load

  /* SUNDAY SCHOOLERS REVERSE CAROUSEL */
  const schoolersMarquee = document.getElementById('schoolersMarquee');
  const schoolersTrack = document.getElementById('schoolersMarqueeTrack');
  const schoolersOriginals = schoolersTrack ? Array.from(schoolersTrack.children) : [];

  const buildSchoolersMarquee = (order = schoolersOriginals) => {
    if (!schoolersMarquee || !schoolersTrack || !order.length) return;

    schoolersTrack.innerHTML = '';
    order.forEach(el => schoolersTrack.appendChild(el.cloneNode(true)));

    const items = Array.from(schoolersTrack.children);
    const itemWidth = items[0].offsetWidth +
      parseFloat(getComputedStyle(items[0]).marginRight || 0);

    const target = Math.max(window.innerWidth, schoolersMarquee.offsetWidth) + itemWidth;
    const repeats = Math.max(1, Math.ceil(target / (itemWidth * items.length)));
    for (let r = 1; r < repeats; r++) {
      items.forEach(el => schoolersTrack.appendChild(el.cloneNode(true)));
    }

    const oneSet = Array.from(schoolersTrack.children);
    oneSet.forEach(el => {
      const clone = el.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      schoolersTrack.appendChild(clone);
    });

    const setWidth = itemWidth * oneSet.length;
    schoolersTrack.style.setProperty('--marquee-duration', `${Math.round(setWidth / 35)}s`);
  };

  buildSchoolersMarquee(shuffleArray(schoolersOriginals));

  /* ==========================================================================
   CAROUSEL CENTER ZOOM (photo at the center grows)
   ========================================================================== */
  const enableCenterZoom = (marquee, maxScale = 1.3) => {
    if (!marquee) return;
    const track = marquee.querySelector('.member-marquee-track');
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Only skip the Facebook/Messenger/Instagram in-app browsers.
    // Phones and Safari are allowed now.
    if (document.documentElement.classList.contains('lite-mode')) return;

    // Only animate while the carousel is on screen
    let onScreen = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
      }).observe(marquee);
    }

    const tick = () => {
      if (onScreen) {
        const box = marquee.getBoundingClientRect();
        const centerX = box.left + box.width / 2;
        const items = track.children;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const r = item.getBoundingClientRect();

          // Skip items that are outside the visible carousel (saves work on phones)
          if (r.right < box.left || r.left > box.right) continue;

          const radius = r.width * 1.25;                  // how close to the center the zoom starts
          const dist = Math.abs(r.left + r.width / 2 - centerX);
          const t = Math.max(0, 1 - dist / radius);
          const eased = t * t * (3 - 2 * t);              // smooth grow and shrink
          const scale = 1 + (maxScale - 1) * eased;

          item.style.setProperty('--center-scale', scale.toFixed(3));
          item.style.zIndex = Math.round(scale * 100);    // enlarged photo sits on top of neighbors
        }
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  enableCenterZoom(document.getElementById('memberMarquee'));
  enableCenterZoom(document.getElementById('schoolersMarquee'));

  /* ----- Reveal replay (moved out of enableCenterZoom so it runs once) ----- */
  if (!isMobile && !reduceMotion) {
    // remember each element's stagger delay so it can replay
    revealElements.forEach(el => {
      el.dataset.delay = el.style.getPropertyValue('--reveal-delay') || '0ms';
    });

    if ('IntersectionObserver' in window) {
      const replayObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.style.setProperty('--reveal-delay', el.dataset.delay);
            el.classList.add('revealed');
            // clear the delay afterwards so hover effects aren't delayed
            setTimeout(() => el.style.setProperty('--reveal-delay', '0ms'), 1500);
          } else {
            // reset when it leaves the screen, so it can animate again
            el.style.setProperty('--reveal-delay', '0ms');
            el.classList.remove('revealed');
          }
        });
      }, { root: null, threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      revealElements.forEach(el => replayObserver.observe(el));
    } else {
      revealElements.forEach(el => el.classList.add('revealed'));
    }
  }

  /* ==========================================================================
     21. CAROUSEL CLICK -> OPEN MEMBERS MODAL
     ========================================================================== */
  const marqueeTrack = document.getElementById('memberMarqueeTrack');

  const slowScrollTo = (container, targetTop, duration = 1500) => {
    const startTop = container.scrollTop;
    const distance = targetTop - startTop;
    let startTime = null;

    // ease-in-out curve: starts slow, speeds up, ends slow
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const step = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      container.scrollTop = startTop + distance * ease(progress);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };


  const openMemberFromCarousel = (item) => {
    const name = (item.querySelector('.marquee-name')?.textContent || '').trim();
    const img = item.querySelector('.marquee-photo');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const highlightMember = () => {
      const cards = document.querySelectorAll('#membersModal .team-member');
      cards.forEach(c => c.classList.remove('member-highlight'));

      const match = Array.from(cards).find(c =>
        c.querySelector('.team-name')?.textContent.trim() === name
      );

      if (match) {
        const scroller = document.querySelector('#membersModal .modal-window');
        const cardTop = match.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        const target = cardTop - (scroller.clientHeight - match.offsetHeight) / 2;
        slowScrollTo(scroller, Math.max(0, target), 1800);
        match.classList.add('member-highlight');
        setTimeout(() => match.classList.remove('member-highlight'), 2500);
      }
    };

    // No animation if the user prefers reduced motion or there is no image
    if (!img || reduceMotion) {
      openMembersModal();
      setTimeout(highlightMember, 250);
      return;
    }

    // 1. Create a flying clone at the exact position of the clicked photo
    const rect = img.getBoundingClientRect();
    const fly = document.createElement('img');
    fly.src = img.src;
    fly.alt = '';
    fly.className = 'fly-photo';
    fly.style.top = `${rect.top}px`;
    fly.style.left = `${rect.left}px`;
    fly.style.width = `${rect.width}px`;
    fly.style.height = `${rect.height}px`;
    document.body.appendChild(fly);

    // 2. Animate it to the center of the screen, larger
    const size = Math.min(220, window.innerWidth * 0.5);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fly.style.width = `${size}px`;
        fly.style.height = `${size}px`;
        fly.style.top = `${(window.innerHeight - size) / 2}px`;
        fly.style.left = `${(window.innerWidth - size) / 2}px`;
      });
    });

    // 3. Open the modal with a soft fade while the photo is in flight
    membersModal.classList.add('from-carousel');
    setTimeout(openMembersModal, 300);

    // 4. Fade the flying photo out, then highlight the member card
    setTimeout(() => {
      fly.style.opacity = '0';
      highlightMember();
    }, 650);

    // 5. Clean up
    setTimeout(() => {
      fly.remove();
      membersModal.classList.remove('from-carousel');
    }, 1100);
  };

  if (marqueeTrack) {
    // One listener on the track covers all cloned items too
    marqueeTrack.addEventListener('click', (e) => {
      const item = e.target.closest('.marquee-item');
      if (item) openMemberFromCarousel(item);
    });

    marqueeTrack.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const item = e.target.closest('.marquee-item');
      if (item) {
        e.preventDefault();
        openMemberFromCarousel(item);
      }
    });
  }

  /* ==========================================================================
   TOUCH: HOLD A PHOTO -> its ministry badges move to the top
   ========================================================================== */
  if (marqueeTrack && window.matchMedia('(hover: none)').matches) {
    const HOLD_MS = 200;        // how long to press before the badges move
    const MOVE_LIMIT = 10;      // finger moves more than this = scrolling, cancel
    let holdItem = null;
    let holdTimer = null;
    let held = false;
    let suppressClick = false;
    let startX = 0, startY = 0;

    const release = () => {
      clearTimeout(holdTimer);
      if (holdItem) {
        holdItem.classList.remove('badges-up');
        holdItem = null;
      }
    };

    marqueeTrack.addEventListener('touchstart', (e) => {
      const item = e.target.closest('.marquee-item');
      if (!item) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      held = false;
      holdItem = item;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        held = true;
        item.classList.add('badges-up');
      }, HOLD_MS);
    }, { passive: true });

    marqueeTrack.addEventListener('touchmove', (e) => {
      if (!holdItem) return;
      const t = e.touches[0];
      if (Math.abs(t.clientX - startX) > MOVE_LIMIT || Math.abs(t.clientY - startY) > MOVE_LIMIT) {
        held = false;
        release();
      }
    }, { passive: true });

    const endTouch = () => {
      if (held) {
        // a long press should NOT also open the members list
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 400);
      }
      held = false;
      release();
    };
    marqueeTrack.addEventListener('touchend', endTouch, { passive: true });
    marqueeTrack.addEventListener('touchcancel', endTouch, { passive: true });

    // Runs before your existing click handler and blocks it after a long press
    marqueeTrack.addEventListener('click', (e) => {
      if (suppressClick) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);
  }

  /* ==========================================================================
   22. STATEMENT OF FAITH - 3D RING CAROUSEL
   The cards sit on an invisible cylinder. `pos` (in cards) is where the ring is
   now, `target` is where it is heading; every frame pos eases toward target.
   ========================================================================== */
  const faithGrid = document.getElementById('faithGrid');
  const faithCards = faithGrid ? Array.from(faithGrid.querySelectorAll('.faith-pillar-card')) : [];

  if (faithCards.length > 2) {
    const n = faithCards.length;
    const step = 360 / n;
    const AUTO_SPEED = 0.2; // cards per second, so one lap takes about 85 seconds
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mod = (a, b) => ((a % b) + b) % b;
    const wrap = d => mod(d + n / 2, n) - n / 2; // shortest signed distance round the ring

    faithGrid.classList.add('ring-stage');
    faithGrid.setAttribute('role', 'region');
    faithGrid.setAttribute('aria-roledescription', 'carousel');
    faithGrid.setAttribute('aria-label', 'Statement of Faith');
    faithGrid.tabIndex = 0;

    const viewport = document.createElement('div');
    viewport.className = 'faith-ring-viewport';
    const ring = document.createElement('div');
    ring.className = 'faith-ring';
    faithCards.forEach(card => ring.appendChild(card));
    viewport.appendChild(ring);
    faithGrid.appendChild(viewport);

    let pos = 0;
    let target = 0;
    let radius = 800;
    let pxPerCard = 300;
    let lastActive = -1;
    let dragging = false;
    let holdUntil = 0; // after a touch, wait before auto-rotating again
    let hoverUntil = 0;
    let frame = 0;
    let lastTime = 0;

    const go = d => { target = Math.round(target) + d; };

    [[-1, 'prev', 'fa-chevron-left', 'Previous belief'], [1, 'next', 'fa-chevron-right', 'Next belief']]
      .forEach(([dir, side, icon, label]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `lightbox-nav-btn lightbox-${side} faith-arrow`;
        btn.setAttribute('aria-label', label);
        btn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
        btn.addEventListener('click', () => go(dir));
        faithGrid.appendChild(btn);
      });

    // Sizes depend on the screen: every card gets the height of the longest one
    const layout = () => {
      faithGrid.style.setProperty('--fh', 'auto');
      const w = faithCards[0].offsetWidth;
      const h = Math.max(...faithCards.map(card => card.offsetHeight));
      const gap = Math.max(28, w * 0.12);
      const padTop = 36;
      const padBottom = window.innerWidth <= 700 ? 112 : 100; // room for the card shadow and the mobile arrows
      radius = (w + gap) / 2 / Math.tan(Math.PI / n);
      pxPerCard = w * 0.9;
      faithGrid.style.setProperty('--fh', `${h}px`);
      viewport.style.height = `${h + padTop + padBottom}px`;
      viewport.style.perspective = `${radius * 1.5}px`;
      ring.style.top = `${padTop + h / 2}px`;
      ring.style.transform = `translateZ(${-radius}px)`; // static: each card turns itself, a ring turned edge-on breaks hit-testing
    };

    const render = (time) => {
      const float = reduceMotion.matches ? 0 : Math.sin(time / 900) * 7;
      faithCards.forEach((card, i) => {
        const rel = wrap(i - pos);                     // signed cards from the front
        const away = Math.abs(rel);                    // 0 = front, n/2 = directly behind
        const front = Math.max(0, 1 - away);           // 1 at the front, 0 one card away
        // side cards stay solid and go out of focus with distance; only the far back of the ring fades
        card.style.opacity = (away <= 3 ? 1 - 0.06 * away : Math.max(0.1, 0.82 - 0.2 * (away - 3))).toFixed(3);
        const blur = Math.min(away, 2) * 0.5;
        card.style.filter = blur < 0.05 ? '' : `blur(${blur.toFixed(2)}px)`;
        card.style.pointerEvents = away < 3.5 ? '' : 'none';
        card.style.transform =
          `rotateY(${rel * step}deg) translateZ(${radius}px) translateY(${(float * front * front).toFixed(2)}px) scale(${(1 + 0.1 * front).toFixed(3)})`;
      });

      const active = mod(Math.round(pos), n);
      if (active !== lastActive) {
        if (lastActive >= 0) faithCards[lastActive].classList.remove('is-active');
        faithCards[active].classList.add('is-active');
        lastActive = active;
      }
    };

    const tick = (time) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
      lastTime = time;

      // only a card or an arrow under the mouse pauses the ring, not the empty space around them
      if (faithGrid.querySelector('.faith-pillar-card:hover, .faith-arrow:hover')) hoverUntil = time + 250;
      const paused = time < hoverUntil || dragging || time < holdUntil
        || faithGrid.matches(':focus-visible') || faithGrid.querySelector(':focus-visible');
      if (!reduceMotion.matches && !paused) target += AUTO_SPEED * dt;

      pos = reduceMotion.matches ? target : pos + (target - pos) * (1 - Math.exp(-dt * (dragging ? 18 : 7)));
      render(time);
    };

    // Only animate while the ring is on screen
    const setRunning = (on) => {
      if (on && !frame) { lastTime = performance.now(); frame = requestAnimationFrame(tick); }
      if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting)).observe(faithGrid);
    } else {
      setRunning(true);
    }

    // Hover pauses the ring (checked every frame in tick) and settles it on the nearest card
    faithCards.forEach((card, i) => {
      // Hover pauses the ring (checked in tick) and settles it on the nearest card
      card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') target = Math.round(target);
      });
      // Click a card to bring it to the front
      card.addEventListener('click', () => {
        const here = Math.round(target);
        target = here + wrap(i - here);
      });
    });

    // Drag with mouse or finger; vertical swipes still scroll the page (touch-action: pan-y)
    let down = false;
    let moved = false;
    let startX = 0;
    let startTarget = 0;
    let lastX = 0;
    let lastMove = 0;
    let velocity = 0;
    viewport.addEventListener('pointerdown', e => {
      if (e.button || !e.target.closest('.faith-pillar-card')) return; // drag only from a card
      down = true; moved = false;
      startX = lastX = e.clientX;
      startTarget = target;
      velocity = 0;
    });
    viewport.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true; dragging = true;
        viewport.setPointerCapture(e.pointerId);
      }
      if (!moved) return;
      target = startTarget - dx / pxPerCard;
      const now = performance.now();
      velocity = 0.8 * velocity + 0.2 * (-(e.clientX - lastX) / pxPerCard) / (Math.max(now - lastMove, 1) / 1000);
      lastX = e.clientX; lastMove = now;
    });
    const endDrag = e => {
      if (!down) return;
      down = false;
      if (moved) {
        dragging = false;
        // a short flick carries on for up to three cards, then settles on a card
        target = Math.round(target + Math.max(-3, Math.min(3, velocity * 0.2)));
      }
      if (e.pointerType === 'touch') holdUntil = performance.now() + 3000;
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

    // Mouse wheel over a card turns the ring; after 6 cards the page scrolls on so nobody is trapped
    let run = 0;
    let lastStep = 0;
    let lastWheel = 0;
    viewport.addEventListener('wheel', e => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta || e.ctrlKey || !e.target.closest('.faith-pillar-card')) return;
      const now = Date.now();
      const dir = Math.sign(delta);
      if (now - lastWheel > 800) run = 0;
      lastWheel = now;
      const resting = now - lastStep < 350;
      if (!resting && run * dir >= 6) return;
      e.preventDefault();
      if (resting) return;
      lastStep = now;
      run = run * dir > 0 ? run + dir : dir;
      go(dir);
    }, { passive: false });

    faithGrid.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      go(e.key === 'ArrowLeft' ? -1 : 1);
    });

    window.addEventListener('resize', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
    render(0);
  }
  /* ==========================================================================
     QUIZ: TEST YOUR KNOWLEDGE ABOUT SAVED BY GRACE CHURCH
     ========================================================================== */
  const quizModal = document.getElementById('quizModal');

  if (quizModal && typeof QUIZ_QUESTIONS !== 'undefined' && QUIZ_QUESTIONS.length) {
    const quizBody = document.getElementById('quizBody');
    const ROUND_SIZE = Math.min(10, QUIZ_QUESTIONS.length);
    const quizEsc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const quizShuffle = (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    let seen = new Set();      // questions already asked (no repeats until all are used)
    let round = [];
    let qIndex = 0;
    let score = 0;

    const pickRound = () => {
      let pool = QUIZ_QUESTIONS.map((_, i) => i).filter(i => !seen.has(i));
      if (pool.length < ROUND_SIZE) { seen = new Set(); pool = QUIZ_QUESTIONS.map((_, i) => i); }
      const chosen = quizShuffle(pool).slice(0, ROUND_SIZE);
      chosen.forEach(i => seen.add(i));
      return chosen.map(i => {
        const item = QUIZ_QUESTIONS[i];
        return {
          q: item.q,
          why: item.why || '',
          options: quizShuffle([{ t: item.a, ok: true }, ...item.w.map(t => ({ t, ok: false }))])
        };
      });
    };

    const renderIntro = () => {
      quizBody.innerHTML = `
        <div class="quiz-intro">
          <div class="quiz-intro-icon"><i class="fa-solid fa-lightbulb"></i></div>
          <p>Answer ${ROUND_SIZE} random multiple-choice questions about the history, beliefs, and ministries of Saved by Grace Church. Every round is different!</p>
          <button type="button" class="btn btn-primary btn-lg" id="quizStart"><i class="fa-solid fa-play"></i> Start Quiz</button>
        </div>`;
      document.getElementById('quizStart').addEventListener('click', startRound);
    };

    const startRound = () => {
      round = pickRound();
      qIndex = 0;
      score = 0;
      renderQuestion();
    };

    const renderQuestion = () => {
      const item = round[qIndex];
      const letters = ['A', 'B', 'C', 'D', 'E'];
      quizBody.innerHTML = `
        <div class="quiz-progress">
          <span>Question ${qIndex + 1} of ${round.length}</span>
          <span class="quiz-score-live">Score: ${score}</span>
        </div>
        <div class="quiz-bar"><span style="width:${(qIndex / round.length) * 100}%"></span></div>
        <h4 class="quiz-question">${quizEsc(item.q)}</h4>
        <div class="quiz-options">
          ${item.options.map((o, i) => `
            <button type="button" class="quiz-option" data-i="${i}">
              <span class="quiz-letter">${letters[i]}</span><span>${quizEsc(o.t)}</span>
            </button>`).join('')}
        </div>
        <div id="quizAfter"></div>`;

      quizBody.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', () => answer(Number(btn.dataset.i)));
      });
    };

    const answer = (picked) => {
      const item = round[qIndex];
      const isRight = item.options[picked].ok;
      if (isRight) score++;

      quizBody.querySelectorAll('.quiz-option').forEach((btn, i) => {
        btn.disabled = true;
        if (item.options[i].ok) btn.classList.add('correct');
        else if (i === picked) btn.classList.add('wrong');
        else btn.classList.add('dim');
      });

      const last = qIndex === round.length - 1;
      document.getElementById('quizAfter').innerHTML = `
        <div class="quiz-feedback">
          <strong>${isRight ? '✓ Correct!' : '✗ Not quite.'}</strong>
          ${quizEsc(item.why)}
        </div>
        <div class="quiz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="quizNext">
            ${last ? 'See My Score' : 'Next Question'} <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>`;
      quizBody.querySelector('.quiz-score-live').textContent = `Score: ${score}`;
      document.getElementById('quizNext').addEventListener('click', () => {
        if (last) renderResult();
        else { qIndex++; renderQuestion(); }
      });
      document.getElementById('quizNext').focus();
    };

    const renderResult = () => {
      const pct = Math.round((score / round.length) * 100);
      let title = 'Keep Learning!';
      let msg = 'Visit our About section and history to learn more about our church family.';
      let icon = 'fa-book-open';
      if (pct >= 90) { title = 'Excellent!'; msg = 'You know Saved by Grace Church very well. Praise God!'; icon = 'fa-trophy'; }
      else if (pct >= 70) { title = 'Great Job!'; msg = 'You know our church well. Try another round to get them all.'; icon = 'fa-medal'; }
      else if (pct >= 50) { title = 'Good Effort!'; msg = 'You are on your way. Another round will help you learn more.'; icon = 'fa-star'; }

      quizBody.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-intro-icon"><i class="fa-solid ${icon}"></i></div>
          <h4>${title}</h4>
          <div class="quiz-result-score">${score} / ${round.length}</div>
          <p>${msg}</p>
          <div class="quiz-actions">
            <button type="button" class="btn btn-primary" id="quizAgain"><i class="fa-solid fa-rotate"></i> Play Again</button>
            <button type="button" class="btn btn-secondary" id="quizDone">Close</button>
          </div>
        </div>`;
      document.getElementById('quizAgain').addEventListener('click', startRound);
      document.getElementById('quizDone').addEventListener('click', closeQuiz);
    };

    const openQuiz = () => {
      renderIntro();
      quizModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeQuiz = () => {
      quizModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.open-quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => { e.preventDefault(); openQuiz(); });
    });
    document.getElementById('quizModalClose').addEventListener('click', closeQuiz);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && quizModal.classList.contains('active')) closeQuiz();
    });
  }

  /* ==========================================================================
   FUN & GAMES MODAL (the quiz is game card #1)
   ========================================================================== */
  setupSimpleModal('gamesModal', 'gamesModalClose', '.open-games-btn');

  // choosing the quiz: hide the games list, and bring it back when the quiz closes
  const gameQuizCard = document.getElementById('gameQuizCard');
  let quizFromGames = false;
  if (gameQuizCard && quizModal) {
    gameQuizCard.addEventListener('click', () => {
      quizFromGames = true;
      document.getElementById('gamesModal').classList.remove('active');
    });

    new MutationObserver(() => {
      if (quizFromGames && !quizModal.classList.contains('active')) {
        quizFromGames = false;
        document.getElementById('gamesModal').classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    }).observe(quizModal, { attributes: true, attributeFilter: ['class'] });
  }
  /* ==========================================================================
   GAME CARDS: 3D FLIP (back = how to play) + STACKED -> SCATTERED,
   same timing as the service cards
   ========================================================================== */
  (() => {
    const modal = document.getElementById('gamesModal');
    const grid = modal && modal.querySelector('.games-grid');
    if (!grid) return;
    const win = modal.querySelector('.modal-window');
    const cards = Array.from(grid.querySelectorAll('.game-card'));

    // Edit the instructions here. The key is the card's data-game ("quiz" and "soon" are special).
    const HOW_TO = {
      quiz: ['Answer 10 random questions about our church.', 'Pick one answer for each question.', 'Read the note, then tap Next.'],
      scramble: ['Read the reference shown.', 'Tap the words in the right order.', 'Stuck? Use Hint or Reset.'],
      memory: ['Flip two cards at a time.', 'Matching pairs stay open.', 'Find all 6 pairs in few moves.'],
      whoami: ['Read the first clue.', 'Pick the Bible character.', 'Fewer clues give more points.'],
      sort: ['Choose a section of the Bible.', 'Tap the books in Bible order.', 'A wrong tap costs 2 seconds.'],
      trivia: ['Choose Easy, Medium or Hard.', 'Answer 10 multiple-choice questions.', 'See your score at the end.'],
      truefalse: ['Read each statement.', 'Decide if it is True or False.', 'Check the reference, then go on.'],
      complete: ['Choose to pick or type answers.', 'Fill in the missing word.', 'Verses are from the KJV.'],
      songguess: ['Choose English or Bisaya.', 'Read the lines from a verse.', 'Pick 1 of 10 song titles.'],
      secret: ['Ask the admin for the PIN.', 'Enter it to unlock.', 'Pick a secret game.'],
      soon: ['New Bible games are on the way.', 'Check back soon!']
    };

    cards.forEach(card => {
      const soon = card.classList.contains('is-soon');
      const key = soon ? 'soon' : (card.dataset.game || 'quiz');
      const title = (card.querySelector('.game-card-title')?.textContent || 'Game').trim();
      const steps = HOW_TO[key] || [];

      const front = document.createElement('span');
      front.className = 'game-face game-face-front';
      front.append(...Array.from(card.childNodes));

      const back = document.createElement('span');
      back.className = 'game-face game-face-back';
      back.innerHTML = `
        <span class="game-back-eyebrow">${soon ? 'Coming soon' : 'How to Play'}</span>
        <span class="game-back-title">${title}</span>
        <span class="game-back-steps">${steps.map(s => `<span class="game-back-step">${s}</span>`).join('')}</span>
        ${soon ? '' : '<span class="game-back-play">Play <i class="fa-solid fa-arrow-right"></i></span>'}`;

      const flip = document.createElement('span');
      flip.className = 'game-flip';
      flip.append(front, back);
      card.appendChild(flip);
      card.classList.add('is-flip');
      if (soon) card.tabIndex = 0;
      card.setAttribute('aria-label', `${title}. How to play: ${steps.join(' ')}`);

      card._setFlip = (on) => card.classList.toggle('is-flipped', on);
      card.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') card._setFlip(true); });
      card.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') card._setFlip(false); });
      card.addEventListener('focus', () => { if (card.matches(':focus-visible')) card._setFlip(true); });
      card.addEventListener('blur', () => card._setFlip(false));
    });

    // Touch: the first tap flips to the instructions, the second tap plays.
    // Runs in the capture phase so the first tap never reaches the card's "start game" listeners.
    let lastType = 'mouse';
    grid.addEventListener('pointerdown', (e) => { lastType = e.pointerType || 'mouse'; }, true);
    grid.addEventListener('keydown', () => { lastType = 'keyboard'; }, true);
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.game-card');
      if (!card || lastType !== 'touch' || card.classList.contains('is-flipped')) return;
      e.preventDefault();
      e.stopPropagation();
      cards.forEach(c => c._setFlip(c === card));
    }, true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      new MutationObserver(() => { if (!modal.classList.contains('active')) cards.forEach(c => c._setFlip(false)); })
        .observe(modal, { attributes: true, attributeFilter: ['class'] });
      return;
    }

    // offsetTop / offsetLeft ignore transforms, so the numbers stay right while cards move
    const measure = () => {
      const cx = cards.reduce((s, c) => s + c.offsetLeft + c.offsetWidth / 2, 0) / cards.length;
      let cy = cards.reduce((s, c) => s + c.offsetTop + c.offsetHeight / 2, 0) / cards.length;
      // the list can be taller than the window (phones): keep the pile where it can be seen
      let gridTop = 0;
      for (let el = grid; el && el !== win && el !== modal; el = el.offsetParent) gridTop += el.offsetTop;
      const seenMiddle = cards[0].offsetTop + Math.max(cards[0].offsetHeight / 2, (win.clientHeight - gridTop) / 2);
      cy = Math.min(cy, seenMiddle);

      const mid = (cards.length - 1) / 2;
      cards.forEach((c, i) => {
        const k = i - mid;
        c.style.setProperty('--sx', `${(cx - (c.offsetLeft + c.offsetWidth / 2) + k * 5).toFixed(1)}px`);
        c.style.setProperty('--sy', `${(cy - (c.offsetTop + c.offsetHeight / 2) + Math.abs(k) * 2).toFixed(1)}px`);
        c.style.setProperty('--sr', `${(k * 3).toFixed(1)}deg`);
        c.style.setProperty('--sz', String(20 - Math.round(Math.abs(k))));
      });
    };

    let timer = 0, open = false;
    new MutationObserver(() => {
      const now = modal.classList.contains('active');
      if (now === open) return;
      open = now;
      clearTimeout(timer);
      cards.forEach(c => c._setFlip(false));

      // jump straight into the pile (no animation), then fan out left to right after 1 second
      grid.classList.add('is-instant', 'is-stacked');
      if (!open) return;
      win.scrollTop = 0;
      measure();
      cards.forEach((c, i) => c.style.setProperty('--stack-delay', `${(i * 0.1).toFixed(2)}s`));
      void grid.offsetWidth;
      grid.classList.remove('is-instant');
      timer = setTimeout(() => grid.classList.remove('is-stacked'), 1000);
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  })();
  /* ==========================================================================
   GAMES: Verse Scramble, Memory Match, Who Am I?
   ========================================================================== */
  (() => {
    const playModal = document.getElementById('gamePlayModal');
    const listModal = document.getElementById('gamesModal');
    if (!playModal || !listModal) return;

    const body = document.getElementById('gamePlayBody');
    const titleEl = document.getElementById('gamePlayTitle');
    const subEl = document.getElementById('gamePlaySub');
    const gEsc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const gShuffle = (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    let timers = [];
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); };

    // tiny sound helper (no audio files): countdown ticks, beeps and a buzzer
    let actx;
    const beep = (f = 880, dur = 0.12, vol = 0.18, type = 'sine') => {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      } catch (e) { /* no audio available: the countdown still works silently */ }
    };

    const RING = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="cd-track" cx="60" cy="60" r="52"/>';

    // big centred "3 2 1 GO!" with a sweeping red ring and a beep on every step
    const startCountdown = (done) => {
      const box = document.createElement('div');
      box.className = 'cd-overlay';
      box.setAttribute('role', 'status');
      box.innerHTML = `<div class="cd-ring cd-big">${RING}<circle class="cd-bar" cx="60" cy="60" r="52" pathLength="100"/></svg><b></b></div>`;
      document.body.appendChild(box);
      const ring = box.firstElementChild, num = ring.querySelector('b');
      const step = (n) => {
        num.textContent = n > 0 ? n : 'GO!';
        ring.classList.toggle('go', n === 0);
        ring.classList.remove('tick'); void ring.offsetWidth; ring.classList.add('tick');
        beep(n > 0 ? 700 : 1250, n > 0 ? 0.15 : 0.45, 0.25);
        if (n > 0) later(() => step(n - 1), 1000);
        else later(() => { box.remove(); done(); }, 700);
      };
      step(3);
    };

    /* ---------------- VERSE SCRAMBLE ---------------- */
    const startScramble = () => {
      titleEl.textContent = 'Verse Scramble';
      subEl.textContent = 'Rebuild the verse shown below by tapping the words in the right order.';
      const pool = KJV_DEVOTIONALS.filter(v => v.text.split(/\s+/).length <= 24);
      let lastRef = '';

      const round = () => {
        let v;
        do { v = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && v.reference === lastRef);
        lastRef = v.reference;
        const words = v.text.split(/\s+/);
        let bank = gShuffle(words.map((_, i) => i));
        let answer = [];
        let done = false;
        let msg = '';

        const draw = () => {
          body.innerHTML = `
          <div class="gm-target"><i class="fa-solid fa-book-bible"></i> Build this verse: <strong>${gEsc(v.reference)} (KJV)</strong></div>
            <div class="gm-answer">${answer.length
              ? answer.map(id => `<button type="button" class="gm-word" data-a="${id}">${gEsc(words[id])}</button>`).join('')
              : '<span class="gm-placeholder">Tap the words below in the right order</span>'}</div>
            <div class="gm-bank">${bank.map(id => `<button type="button" class="gm-word" data-b="${id}">${gEsc(words[id])}</button>`).join('')}</div>
            <div class="gm-msg">${msg}</div>
                       <div class="quiz-actions">
              ${done ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-act="hint"><i class="fa-regular fa-lightbulb"></i> Hint</button>'}
              ${done ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-act="reset"><i class="fa-solid fa-rotate-left"></i> Reset</button>'}
              ${done ? '<button type="button" class="btn btn-secondary btn-sm" data-act="replay"><i class="fa-solid fa-rotate"></i> Play again</button>' : ''}
              <button type="button" class="btn btn-primary btn-sm" data-act="new"><i class="fa-solid fa-shuffle"></i> ${done ? 'Next verse' : 'Skip'}</button>
            </div>`;
        };

        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          if (b.dataset.b !== undefined && !done) {
            const id = +b.dataset.b;
            bank = bank.filter(x => x !== id);
            answer.push(id);
            msg = '';
            if (!bank.length) {
              if (answer.map(i => words[i]).join(' ') === words.join(' ')) {
                done = true;
                msg = `<strong>\u2713 Correct!</strong> ${gEsc(v.reference)} (KJV)`;
              } else {
                msg = 'Not quite. Tap a word to take it back, or press Reset.';
              }
            }
            draw();
          } else if (b.dataset.a !== undefined && !done) {
            const id = +b.dataset.a;
            answer = answer.filter(x => x !== id);
            bank.push(id);
            msg = '';
            draw();
          } else if (b.dataset.act === 'hint') {
            msg = `Hint: ${gEsc(v.reference)} starts with \u201C${gEsc(words.slice(0, 3).join(' '))}\u2026\u201D`;
            draw();
          } else if (b.dataset.act === 'reset') {
            bank = gShuffle(words.map((_, i) => i)); answer = []; msg = ''; draw();
          } else if (b.dataset.act === 'new') {
            round();
          } else if (b.dataset.act === 'replay') {
            bank = gShuffle(words.map((_, i) => i)); answer = []; done = false; msg = ''; draw();
          }
        };
        draw();
      };
      round();
    };

    /* ---------------- MEMORY MATCH ---------------- */
    const startMemory = () => {
      titleEl.textContent = 'Memory Match';
      subEl.textContent = 'Find all 6 matching pairs in the fewest moves.';
      const icons = ['fa-cross', 'fa-dove', 'fa-book-bible', 'fa-church', 'fa-hands-praying', 'fa-heart'];

      const play = () => {
        const deck = gShuffle([...icons, ...icons]);
        let open = [], matched = 0, moves = 0, lock = false;

        body.innerHTML = `
          <div class="quiz-progress"><span>Moves: <b id="mmMoves">0</b></span><span class="quiz-score-live">Pairs: <b id="mmPairs">0</b> / ${icons.length}</span></div>
          <div class="mm-grid">${deck.map((ic, i) => `
            <button type="button" class="mm-card" data-i="${i}" data-ic="${ic}" aria-label="Card ${i + 1}">
              <span class="mm-inner">
                <span class="mm-face mm-front"><i class="fa-solid fa-question"></i></span>
                <span class="mm-face mm-back"><i class="fa-solid ${ic}"></i></span>
              </span>
            </button>`).join('')}</div>
          <div class="gm-msg" id="mmMsg"></div>
          <div class="quiz-actions"><button type="button" class="btn btn-secondary btn-sm" data-act="again"><i class="fa-solid fa-rotate"></i> Play Again</button></div>`;

        body.onclick = (e) => {
          if (e.target.closest('[data-act="again"]')) { play(); return; }
          const card = e.target.closest('.mm-card');
          if (!card || lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
          card.classList.add('flipped');
          open.push(card);
          if (open.length < 2) return;
          moves++;
          document.getElementById('mmMoves').textContent = moves;
          const [a, b] = open;
          if (a.dataset.ic === b.dataset.ic) {
            a.classList.add('matched'); b.classList.add('matched');
            open = [];
            matched++;
            document.getElementById('mmPairs').textContent = matched;
            if (matched === icons.length) {
              const rating = moves <= 8 ? 'Amazing memory!' : moves <= 14 ? 'Well done!' : 'Good job, try for fewer moves!';
              document.getElementById('mmMsg').innerHTML = `<strong>\u2713 All pairs found in ${moves} moves.</strong> ${rating}`;
              const again = body.querySelector('[data-act="again"]');
              if (again) again.classList.replace('btn-secondary', 'btn-primary');
            }
          } else {
            lock = true;
            later(() => { a.classList.remove('flipped'); b.classList.remove('flipped'); open = []; lock = false; }, 800);
          }
        };
      };
      play();
    };

    /* ---------------- WHO AM I? ---------------- */
    const PEOPLE = [
      { name: 'Moses', clues: ['I was placed in a basket on a river as a baby.', 'God spoke to me from a burning bush.', 'I led Israel out of Egypt.'] },
      { name: 'David', clues: ['I was a shepherd boy.', 'I defeated a giant with a sling and a stone.', 'I became king of Israel and wrote many psalms.'] },
      { name: 'Noah', clues: ['I was a righteous man in a wicked generation.', 'God told me to build an ark.', 'I saved my family and the animals from the flood.'] },
      { name: 'Daniel', clues: ['I was taken captive to Babylon.', 'I refused to eat the king\u2019s food.', 'I was thrown into a den of lions, and God shut their mouths.'] },
      { name: 'Esther', clues: ['I was a Jewish orphan raised by my cousin.', 'I became queen of Persia.', 'I risked my life to save my people.'] },
      { name: 'Peter', clues: ['I was a fisherman called by Jesus.', 'I walked on water for a moment.', 'I denied Jesus three times, yet was forgiven.'] },
      { name: 'Paul', clues: ['I once persecuted the church.', 'I met Jesus on the road to Damascus.', 'I wrote many letters in the New Testament.'] },
      { name: 'Joseph', clues: ['My brothers sold me into slavery.', 'I interpreted Pharaoh\u2019s dreams.', 'I became a ruler in Egypt and forgave my brothers.'] },
      { name: 'Jonah', clues: ['God told me to go to Nineveh.', 'I ran away on a ship and a great storm came.', 'I spent three days inside a great fish.'] },
      { name: 'Ruth', clues: ['I came from the land of Moab.', 'I stayed with my mother-in-law Naomi.', 'I gathered grain in the fields of Boaz.'] }
    ];

    const startWho = () => {
      titleEl.textContent = 'Who Am I?';
      subEl.textContent = 'Guess the Bible character. 3 points with 1 clue, 2 with 2 clues, 1 with 3 clues.';
      const ROUNDS = 5;

      const play = () => {
        const picks = gShuffle(PEOPLE).slice(0, ROUNDS);
        let r = 0, score = 0;

        const question = () => {
          const p = picks[r];
          const options = gShuffle([p.name, ...gShuffle(PEOPLE.filter(x => x.name !== p.name)).slice(0, 3).map(x => x.name)]);
          let shown = 1, answered = false;

          const draw = (feedback) => {
            const letters = ['A', 'B', 'C', 'D'];
            body.innerHTML = `
              <div class="quiz-progress"><span>Round ${r + 1} of ${ROUNDS}</span><span class="quiz-score-live">Score: ${score}</span></div>
              <div class="quiz-bar"><span style="width:${(r / ROUNDS) * 100}%"></span></div>
              <div class="wai-clues">${p.clues.slice(0, shown).map((c, i) => `<p class="wai-clue"><b>Clue ${i + 1}</b>${gEsc(c)}</p>`).join('')}</div>
              <div class="quiz-options">${options.map((o, i) => `
                <button type="button" class="quiz-option ${answered ? (o === p.name ? 'correct' : (o === answered ? 'wrong' : 'dim')) : ''}" data-o="${gEsc(o)}" ${answered ? 'disabled' : ''}>
                  <span class="quiz-letter">${letters[i]}</span><span>${gEsc(o)}</span>
                </button>`).join('')}</div>
              ${feedback ? `<div class="quiz-feedback">${feedback}</div>` : ''}
              <div class="quiz-actions">
                ${answered ? `<button type="button" class="btn btn-primary btn-sm" data-act="next">${r === ROUNDS - 1 ? 'See My Score' : 'Next'} <i class="fa-solid fa-arrow-right"></i></button>`
                : `<button type="button" class="btn btn-secondary btn-sm" data-act="clue" ${shown >= p.clues.length ? 'disabled' : ''}><i class="fa-regular fa-lightbulb"></i> Show next clue</button>`}
              </div>`;
          };

          body.onclick = (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            if (btn.dataset.act === 'clue' && shown < p.clues.length) { shown++; draw(); }
            else if (btn.dataset.act === 'next') { r++; r < ROUNDS ? question() : result(); }
            else if (btn.dataset.o !== undefined && !answered) {
              answered = btn.dataset.o;
              if (answered === p.name) {
                const pts = 4 - shown;
                score += pts;
                draw(`<strong>\u2713 Correct!</strong> You are right, it is ${gEsc(p.name)}. +${pts} point${pts > 1 ? 's' : ''}.`);
              } else {
                draw(`<strong>\u2717 Not quite.</strong> The answer was ${gEsc(p.name)}.`);
              }
            }
          };
          draw();
        };

        const result = () => {
          const max = ROUNDS * 3;
          const msg = score >= max * 0.8 ? 'Excellent! You know your Bible well.' : score >= max * 0.5 ? 'Great job! Keep reading the Word.' : 'Good try! Play again to learn more.';
          body.innerHTML = `
            <div class="quiz-result">
              <div class="quiz-intro-icon"><i class="fa-solid fa-trophy"></i></div>
              <div class="quiz-result-score">${score} / ${max}</div>
              <p>${msg}</p>
              <div class="quiz-actions"><button type="button" class="btn btn-primary" data-act="again"><i class="fa-solid fa-rotate"></i> Play Again</button></div>
            </div>`;
          body.onclick = (e) => { if (e.target.closest('[data-act="again"]')) play(); };
        };
        question();
      };
      play();
    };
    /* ---------------- BOOKS OF THE BIBLE SPEED SORT ---------------- */
    const BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'];

    const startSort = () => {
      titleEl.textContent = 'Books Speed Sort';
      subEl.textContent = 'Tap the books in Bible order before time runs out. A wrong tap costs 2 seconds.';
      const sec = (a, b) => BOOKS.slice(BOOKS.indexOf(a), BOOKS.indexOf(b) + 1);
      const MODES = [
        { name: 'The Gospels', books: sec('Matthew', 'John'), secs: 10 },
        { name: 'Law of Moses', books: sec('Genesis', 'Deuteronomy'), secs: 20 },
        { name: 'OT History', books: sec('Joshua', 'Esther'), secs: 45 },
        { name: 'Paul\u2019s Letters', books: sec('Romans', 'Philemon'), secs: 50 },
        { name: 'New Testament', books: sec('Matthew', 'Revelation'), secs: 90 },
        { name: 'All 66 Books', books: BOOKS, secs: 200 }
      ];

      const menu = () => {
        timers.forEach(clearTimeout); timers = [];     // clearTimeout also stops setInterval ids
        body.innerHTML = `<div class="quiz-options">${MODES.map((m, i) => `
          <button type="button" class="quiz-option" data-m="${i}">
            <span class="quiz-letter">${m.books.length}</span><span>${m.name} (${m.secs}s)</span>
          </button>`).join('')}</div>`;
        body.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) play(MODES[+b.dataset.m]); };
      };

      const play = (mode) => {
        timers.forEach(clearTimeout); timers = [];
        document.querySelectorAll('.cd-overlay').forEach(e => e.remove());
        const order = mode.books, total = mode.secs;
        let bank = gShuffle(order), placed = [], left = total, mistakes = 0, iv = 0;

        const end = (won) => {
          clearInterval(iv);
          if (won) { beep(660, 0.12, 0.2); later(() => beep(990, 0.3, 0.2), 130); }
          body.innerHTML = `
            <div class="quiz-result">
              <div class="quiz-intro-icon"><i class="fa-solid ${won ? 'fa-trophy' : 'fa-hourglass-end'}"></i></div>
              <div class="quiz-result-score">${won ? 'Sorted!' : 'Time\u2019s up!'}</div>
              <p>${won
              ? `${mode.name} done with ${left}s to spare and ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`
              : `You placed ${placed.length} of ${order.length}. Next was ${gEsc(order[placed.length])}.`}</p>
              <div class="quiz-actions">
                <button type="button" class="btn btn-primary" data-act="again"><i class="fa-solid fa-rotate"></i> Play again</button>
                <button type="button" class="btn btn-secondary" data-act="menu">Choose section</button>
              </div>
            </div>`;
          body.onclick = (e) => {
            const a = e.target.closest('[data-act]');
            if (a) a.dataset.act === 'again' ? play(mode) : menu();
          };
        };

        // updates the big red ring and number
        const show = () => {
          const ring = document.getElementById('ssRing');
          const t = document.getElementById('ssTime');
          const bar = document.getElementById('ssBar');
          const m = document.getElementById('ssMiss');
          if (t) t.textContent = left;
          if (bar) bar.style.strokeDashoffset = 100 * (1 - left / total);
          if (ring) {
            ring.classList.toggle('urgent', left <= 10);
            ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop');
          }
          if (m) m.textContent = mistakes;
          if (left <= 0) end(false);
        };

        const draw = () => {
          body.innerHTML = `
            <div class="cd-ring ${left <= 10 ? 'urgent' : ''}" id="ssRing">${RING}<circle class="cd-bar" id="ssBar" cx="60" cy="60" r="52" pathLength="100" style="stroke-dashoffset:${100 * (1 - left / total)}"/></svg><b id="ssTime">${left}</b></div>
            <div class="quiz-progress">
              <span>${placed.length} / ${order.length} placed</span>
              <span class="quiz-score-live">Mistakes: <b id="ssMiss">${mistakes}</b></span>
            </div>
            <div class="gm-answer">${placed.length
              ? placed.map((n, i) => `<span class="gm-word gm-done">${i + 1}. ${n}</span>`).join('')
              : '<span class="gm-placeholder">Tap the first book of this section</span>'}</div>
            <div class="gm-bank">${bank.map(n => `<button type="button" class="gm-word" data-b="${n}">${n}</button>`).join('')}</div>`;
        };

        const onTap = (e) => {
          const b = e.target.closest('[data-b]');
          if (!b) return;
          if (b.dataset.b === order[placed.length]) {
            placed.push(b.dataset.b);
            bank = bank.filter(n => n !== b.dataset.b);
            placed.length === order.length ? end(true) : draw();
          } else {
            mistakes++; left = Math.max(0, left - 2);
            beep(180, 0.18, 0.25, 'square');
            b.classList.add('wrong');
            setTimeout(() => b.classList.remove('wrong'), 400);
            show();
          }
        };

        // 3-2-1-GO first, then the clock starts
        body.onclick = null;
        body.innerHTML = '<p class="gm-placeholder" style="text-align:center">Get ready\u2026</p>';
        startCountdown(() => {
          body.onclick = onTap;
          iv = setInterval(() => {
            left--;
            show();
            if (left > 0) left <= 10 ? beep(1000, 0.12, 0.25) : beep(520, 0.05, 0.07);   // louder beeps in the last 10 s
            else beep(200, 0.7, 0.3, 'sawtooth');                                         // buzzer at zero
          }, 1000);
          timers.push(iv);
          draw();
        });
      };

      menu();
    };

    /* ===== Bible Jeopardy + Spin the Wheel ===== */
    function jwShuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function jwBeep(f, d, v, t) { if (typeof beep === 'function') beep(f, d, v, t); }

    /* Shared multiple-choice markup (reuses the quiz option styles) */
    function mcHTML(opts, picked, ans) {
      return opts.map(function (o, i) {
        var c = picked === null ? '' : (i === ans ? ' correct' : (i === picked ? ' wrong' : ' dim'));
        return '<button type="button" class="quiz-option' + c + '" data-o="' + i + '"' + (picked === null ? '' : ' disabled') +
          '><span class="quiz-letter">' + 'ABCD'[i] + '</span><span>' + gEsc(o) + '</span></button>';
      }).join('');
    }
    function mcBuild(answer, wrong) { var o = jwShuffle([answer].concat(wrong)); return { opts: o, ans: o.indexOf(answer) }; }

    /* ---------- Bible Jeopardy ---------- */
    var JEO = [
      ['Old Testament', [
        [100, 'Who built the ark?', 'Noah', ['Moses', 'Abraham', 'Joshua']],
        [200, 'Which sea did God part so Israel could cross on dry ground?', 'The Red Sea', ['The Jordan River', 'The Dead Sea', 'The Sea of Galilee']],
        [300, 'Who was swallowed by a great fish?', 'Jonah', ['Elijah', 'Job', 'Samson']],
        [400, 'How many plagues did God send on Egypt?', '10', ['7', '12', '40']]]],
      ['New Testament', [
        [100, 'In which town was Jesus born?', 'Bethlehem', ['Nazareth', 'Jerusalem', 'Capernaum']],
        [200, 'How many disciples did Jesus choose?', '12', ['7', '10', '70']],
        [300, 'Who betrayed Jesus for thirty pieces of silver?', 'Judas Iscariot', ['Peter', 'Thomas', 'Matthew']],
        [400, 'Who met Jesus on the road to Damascus and was changed?', 'Saul (Paul)', ['Peter', 'Barnabas', 'Timothy']]]],
      ['Characters', [
        [100, 'Which young shepherd defeated Goliath?', 'David', ['Samuel', 'Saul', 'Jonathan']],
        [200, 'Which king asked God for wisdom?', 'Solomon', ['David', 'Josiah', 'Hezekiah']],
        [300, 'Who was thrown into the lions\u2019 den?', 'Daniel', ['Joseph', 'Elijah', 'Jeremiah']],
        [400, 'Which woman became queen of Persia and saved her people?', 'Esther', ['Ruth', 'Deborah', 'Naomi']]]],
      ['Bible Basics', [
        [100, 'How many books are in the Bible?', '66', ['39', '27', '72']],
        [200, 'Complete: \u201cFor God so loved the world that he gave his only ___\u201d', 'Son', ['Prophet', 'Servant', 'Lamb']],
        [300, 'What is the shortest verse in the Bible?', 'Jesus wept.', ['God is love.', 'Pray without ceasing.', 'Let there be light.']],
        [400, 'Which book has the \u201cLove is patient\u201d chapter?', '1 Corinthians', ['Romans', 'Ephesians', 'Galatians']]]]
    ];

    function startJeopardy() {
      titleEl.textContent = 'Bible Jeopardy';
      subEl.textContent = 'Pick a tile, win the points';
      body.innerHTML =
        '<p class="gm-msg">How many players or teams?</p>' +
        [1, 2, 3, 4].map(function (n) {
          return '<button type="button" class="quiz-option" data-n="' + n + '"><span class="quiz-letter">' + n + '</span><span>' + (n === 1 ? 'Solo player' : n + ' teams') + '</span></button>';
        }).join('');
      body.onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) run(+b.dataset.n); };

      function run(n) {
        var scores = [], used = {}, played = 0, cur = 0, i;
        for (i = 0; i < n; i++) scores.push(0);
        function name(t) { return n === 1 ? 'You' : 'Team ' + (t + 1); }
        function scoreBar() {
          return '<div class="jp-score">' + scores.map(function (s, t) {
            return '<span class="' + (t === cur && n > 1 ? 'on' : '') + '">' + (n === 1 ? 'Score' : 'Team ' + (t + 1)) + ': ' + s + '</span>';
          }).join('') + '</div>';
        }
        function board() {
          var h = scoreBar() + '<div class="jp-board">';
          JEO.forEach(function (c) { h += '<div class="jp-cat">' + gEsc(c[0]) + '</div>'; });
          for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
            var k = c + '-' + r, u = used[k];
            h += '<button type="button" class="jp-tile" data-k="' + k + '"' + (u ? ' disabled' : '') + '>' + (u ? '' : JEO[c][1][r][0]) + '</button>';
          }
          h += '</div><p class="gm-msg">' + (n > 1 ? name(cur) + ', choose a tile. ' : '') + played + ' of 16 played</p>';
          body.innerHTML = h;
          body.onclick = function (e) {
            var t = e.target.closest('.jp-tile'); if (!t || t.disabled) return;
            var p = t.dataset.k.split('-'); ask(t.dataset.k, +p[0], +p[1]);
          };
        }
        function ask(k, c, r) {
          var q = JEO[c][1][r], m = mcBuild(q[2], q[3]);
          function draw(picked, msg) {
            body.innerHTML = scoreBar() +
              '<div class="jp-q"><small>' + gEsc(JEO[c][0]) + ' \u00b7 ' + q[0] + ' points' + (n > 1 ? ' \u00b7 ' + name(cur) : '') + '</small>' + gEsc(q[1]) + '</div>' +
              mcHTML(m.opts, picked, m.ans) +
              (msg ? '<div class="quiz-feedback">' + msg + '</div><div class="quiz-actions"><button type="button" class="btn btn-primary" data-next>' + (played === 16 ? 'See results' : 'Back to board') + '</button></div>' : '');
          }
          draw(null);
          body.onclick = function (e) {
            if (e.target.closest('[data-next]')) { if (played === 16) finish(); else board(); return; }
            var b = e.target.closest('.quiz-option'); if (!b || b.disabled) return;
            var pick = +b.dataset.o, ok = pick === m.ans;
            used[k] = true; played++;
            if (ok) { scores[cur] += q[0]; jwBeep(880, .14, .08, 'triangle'); } else jwBeep(200, .25, .08, 'sawtooth');
            var msg = ok ? 'Correct! +' + q[0] : 'Not quite. The answer is <strong>' + gEsc(q[2]) + '</strong>.';
            cur = (cur + 1) % n; draw(pick, msg);
          };
        }
        function finish() {
          var best = Math.max.apply(null, scores), win = [];
          scores.forEach(function (s, t) { if (s === best) win.push(name(t)); });
          body.innerHTML = '<div class="quiz-result"><h3>' + (n === 1 ? 'You scored ' + best + ' of 4000' : (win.length > 1 ? 'It\u2019s a tie: ' + win.join(' & ') : win[0] + ' wins!')) + '</h3>' +
            scoreBar().replace(/ class="on"/g, '') +
            '<div class="quiz-actions"><button type="button" class="btn btn-primary" data-again>Play again</button></div></div>';
          body.onclick = function (e) { if (e.target.closest('[data-again]')) startJeopardy(); };
        }
        board();
      }
    }

    /* ---------- Spin the Wheel ---------- */
    var WHEEL_KINDS = [
      { k: 'trivia', label: 'TRIVIA', color: '#D6AC48' },
      { k: 'verse', label: 'VERSE', color: '#3f7bea' },
      { k: 'who', label: 'WHO AM I?', color: '#d9485a' },
      { k: 'memory', label: 'MEMORY', color: '#2fae72' }
    ];

    function startWheel() {
      titleEl.textContent = 'Spin the Wheel';
      subEl.textContent = 'Spin for a random challenge';
      var rot = 0, spins = 0, right = 0, busy = false;

      function wheelSVG() {
        var s = '<svg viewBox="-100 -100 200 200" aria-hidden="true">', R = 96, i;
        for (i = 0; i < 8; i++) {
          var a0 = (i * 45 - 90) * Math.PI / 180, a1 = ((i + 1) * 45 - 90) * Math.PI / 180, w = WHEEL_KINDS[i % 4], mid = (i * 45 + 22.5);
          s += '<path d="M0 0L' + (R * Math.cos(a0)).toFixed(1) + ' ' + (R * Math.sin(a0)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(1) + ' ' + (R * Math.sin(a1)).toFixed(1) + 'Z" fill="' + w.color + '" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>' +
            '<text transform="rotate(' + (mid - 90) + ') translate(58 0)" text-anchor="middle" dominant-baseline="middle" font-family="Georgia,serif" font-weight="900" font-size="9" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".6" paint-order="stroke">' + w.label + '</text>';
        }
        return s + '<circle r="12" fill="#F5D77B" stroke="#8a6414" stroke-width="2"/><circle r="4" fill="#101B2D"/></svg>';
      }

      function home(msg) {
        body.innerHTML =
          '<div class="jp-score"><span>Spins: ' + spins + '</span><span>Correct: ' + right + '</span></div>' +
          '<div class="wheel-wrap"><div class="wheel-pointer"></div><div class="wheel-rot" style="transform:rotate(' + rot + 'deg)">' + wheelSVG() + '</div></div>' +
          '<p class="gm-msg">' + (msg || 'Spin to get a random challenge!') + '</p>' +
          '<div class="quiz-actions"><button type="button" class="btn btn-primary" data-spin>' + (spins ? 'Spin again' : 'Spin the wheel') + '</button></div>';
        busy = false;
        body.onclick = function (e) { if (e.target.closest('[data-spin]') && !busy) spin(); };
      }

      function spin() {
        busy = true;
        var btn = body.querySelector('[data-spin]'); if (btn) btn.disabled = true;
        var k = Math.floor(Math.random() * 8), el = body.querySelector('.wheel-rot');
        rot = Math.ceil(rot / 360) * 360 + 360 * 5 + ((360 - (k * 45 + 22.5)) % 360) + (Math.random() - .5) * 27;
        el.style.transform = 'rotate(' + rot + 'deg)';
        // 26 ticks that slow down as the wheel slows
        for (var i = 0; i < 26; i++) (function (i) { later(function () { jwBeep(500, .03, .05, 'square'); }, 150 + Math.pow(i / 25, .6) * 4300); })(i);
        later(function () { spins++; jwBeep(1046, .25, .1, 'triangle'); challenge(WHEEL_KINDS[k % 4]); }, 4700);
      }

      function flat() {
        var out = [];
        JEO.forEach(function (c) { c[1].forEach(function (q) { out.push(q); }); });
        return out;
      }

      function answerUI(kind, question, optsObj, tag, after) {
        function draw(picked, msg) {
          body.innerHTML =
            '<div class="jp-score"><span>Spins: ' + spins + '</span><span>Correct: ' + right + '</span></div>' +
            '<div class="jp-q"><small>' + gEsc(kind) + (tag ? ' \u00b7 ' + gEsc(tag) : '') + '</small>' + question + '</div>' +
            (after && picked === null ? after : '') +
            mcHTML(optsObj.opts, picked, optsObj.ans) +
            (msg ? '<div class="quiz-feedback">' + msg + '</div><div class="quiz-actions"><button type="button" class="btn btn-primary" data-again>Spin again</button></div>' : '');
        }
        draw(null);
        body.onclick = function (e) {
          if (e.target.closest('[data-again]')) { home(); return; }
          var b = e.target.closest('.quiz-option'); if (!b || b.disabled) return;
          var pick = +b.dataset.o, ok = pick === optsObj.ans;
          if (ok) { right++; jwBeep(880, .14, .08, 'triangle'); } else jwBeep(200, .25, .08, 'sawtooth');
          draw(pick, ok ? 'Correct! \ud83c\udf89' : 'Not quite. The answer is <strong>' + gEsc(optsObj.opts[optsObj.ans]) + '</strong>.');
        };
      }

      function challenge(w) {
        if (w.k === 'trivia') {
          var q = flat()[Math.floor(Math.random() * 16)];
          answerUI('Bible Trivia', gEsc(q[1]), mcBuild(q[2], q[3]));
        } else if (w.k === 'who') {
          var p = PEOPLE[Math.floor(Math.random() * PEOPLE.length)];
          var others = jwShuffle(PEOPLE.filter(function (x) { return x.name !== p.name; })).slice(0, 3).map(function (x) { return x.name; });
          var clues = '<div class="wai-clues">' + p.clues.map(function (c) { return '<div class="wai-clue">' + gEsc(c) + '</div>'; }).join('') + '</div>';
          answerUI('Who Am I?', 'Read the clues and guess the character.', mcBuild(p.name, others), '', clues);
        } else if (w.k === 'verse') {
          var RX = /^(.*\s)([A-Za-z']+)([^A-Za-z']*)$/;
          var pool = KJV_DEVOTIONALS.filter(function (v) { return RX.test(v.text); });
          var v = pool[Math.floor(Math.random() * pool.length)], m = v.text.match(RX);
          var words = jwShuffle(pool.filter(function (x) { return x !== v; }).map(function (x) { return x.text.match(RX)[2]; })
            .filter(function (x, i, a) { return x.toLowerCase() !== m[2].toLowerCase() && a.indexOf(x) === i; })).slice(0, 3);
          answerUI('Verse Completion', '\u201c' + gEsc(m[1]) + '<span class="wh-blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>' + gEsc(m[3]) + '\u201d', mcBuild(m[2], words), v.reference);
        } else {
          memory();
        }
      }

      function memory() {
        var list = jwShuffle(BOOKS).slice(0, 5), left = 6, C = 2 * Math.PI * 44;
        body.innerHTML =
          '<div class="jp-q"><small>Memory Challenge</small>Memorise these books in order!</div>' +
          '<ol class="wh-list">' + list.map(function (b) { return '<li>' + gEsc(b) + '</li>'; }).join('') + '</ol>' +
          '<div class="wh-cd"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="wh-cd-track"/><circle cx="50" cy="50" r="44" class="wh-cd-bar" stroke-dasharray="' + C.toFixed(1) + '" style="transition:stroke-dashoffset 1s linear"/></svg><b>' + left + '</b></div>';
        body.onclick = null;
        var bar = body.querySelector('.wh-cd-bar'), num = body.querySelector('.wh-cd b');
        later(function () { bar.style.strokeDashoffset = C; }, 30);
        for (var s = 1; s <= 6; s++) (function (s) {
          later(function () {
            left = 6 - s;
            if (left > 0) { num.textContent = left; jwBeep(left <= 3 ? 880 : 660, .12, .09, 'sine'); return; }
            jwBeep(1175, .3, .1, 'sine');
            var n = Math.floor(Math.random() * 5), m = mcBuild(list[n], jwShuffle(list.filter(function (_, i) { return i !== n; })).slice(0, 3));
            answerUI('Memory Challenge', 'Which book was number <strong>' + (n + 1) + '</strong> in the list?', m);
          }, s * 1000);
        })(s);
      }

      home();
    }

    /* ---------------- open / close ---------------- */
    /* ---------------- shared round runner (Trivia, True or False, Complete the Verse) ---------------- */
    const ROUND = 10;

    const scoreScreen = (score, total, again, menu) => {
      const msg = score >= total * 0.8 ? 'Excellent! You know your Bible well.' : score >= total * 0.5 ? 'Great job! Keep reading the Word.' : 'Good try! Play again to learn more.';
      body.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-intro-icon"><i class="fa-solid fa-trophy"></i></div>
          <div class="quiz-result-score">${score} / ${total}</div>
          <p>${msg}</p>
          <div class="quiz-actions">
            <button type="button" class="btn btn-primary" data-act="again"><i class="fa-solid fa-rotate"></i> Play Again</button>
            ${menu ? '<button type="button" class="btn btn-secondary" data-act="menu">Change level</button>' : ''}
          </div>
        </div>`;
      body.onclick = (e) => {
        const a = e.target.closest('[data-act]');
        if (a) a.dataset.act === 'again' ? again() : menu();
      };
    };

    // items: [{ prompt (html), answer, options (array) or null for typing, why }]
    const runRound = (items, again, menu) => {
      let n = 0, score = 0;
      const clean = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

      const ask = () => {
        const q = items[n];
        let picked = null;

        const draw = () => {
          const answered = picked !== null;
          const right = answered && clean(picked) === clean(q.answer);
          const letters = 'ABCDEFGHIJ';
          const choices = q.options
            ? `<div class="quiz-options${q.options.length > 4 ? ' is-many' : ''}">${q.options.map((o, i) => `
                <button type="button" class="quiz-option ${answered ? (o === q.answer ? 'correct' : (o === picked ? 'wrong' : 'dim')) : ''}" data-o="${gEsc(o)}" ${answered ? 'disabled' : ''}>
                  <span class="quiz-letter">${letters[i]}</span><span>${gEsc(o)}</span>
                </button>`).join('')}</div>`
            : `<form class="gm-type">
                <input type="text" class="form-input" placeholder="Type the missing word" aria-label="Missing word" autocomplete="off" autocapitalize="off" spellcheck="false" value="${answered ? gEsc(picked) : ''}" ${answered ? 'disabled' : ''}>
                ${answered ? '' : '<button type="submit" class="btn btn-primary btn-sm">Check</button>'}
              </form>`;

          body.innerHTML = `
            <div class="quiz-progress"><span>Question ${n + 1} of ${items.length}</span><span class="quiz-score-live">Score: ${score}</span></div>
            <div class="quiz-bar"><span style="width:${(n / items.length) * 100}%"></span></div>
            <h4 class="quiz-question">${q.prompt}</h4>
            ${choices}
            ${answered ? `
              <div class="quiz-feedback"><strong>${right ? '\u2713 Correct!' : `\u2717 Not quite. The answer is ${gEsc(q.answer)}.`}</strong> ${gEsc(q.why)}</div>
              <div class="quiz-actions"><button type="button" class="btn btn-primary btn-sm" data-act="next">${n === items.length - 1 ? 'See My Score' : 'Next'} <i class="fa-solid fa-arrow-right"></i></button></div>` : ''}`;

          const form = body.querySelector('.gm-type');
          if (form) form.onsubmit = (e) => {
            e.preventDefault();
            const value = form.querySelector('input').value.trim();
            if (value && picked === null) answer(value);
          };
          if (answered) body.querySelector('[data-act="next"]').focus({ preventScroll: true });
          else if (form && !window.matchMedia('(hover: none)').matches) form.querySelector('input').focus({ preventScroll: true });
        };

        const answer = (value) => {
          picked = value;
          if (clean(value) === clean(q.answer)) score++;
          draw();
        };

        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          if (b.dataset.act === 'next') { n++; n < items.length ? ask() : scoreScreen(score, items.length, again, menu); }
          else if (b.dataset.o !== undefined && picked === null) answer(b.dataset.o);
        };
        draw();
      };
      ask();
    };

    const levelMenu = (levels, pick) => {
      body.innerHTML = `<div class="quiz-options">${levels.map((l, i) => `
        <button type="button" class="quiz-option" data-m="${i}">
          <span class="quiz-letter"><i class="fa-solid ${l.icon}"></i></span><span><b>${l.name}</b> &ndash; ${l.note}</span>
        </button>`).join('')}</div>`;
      body.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) pick(levels[+b.dataset.m]); };
    };

    /* ---------------- BIBLE TRIVIA CHALLENGE ---------------- */
    // [question, correct answer, [wrong answers], reference]
    const TRIVIA = {
      easy: [
        ['Who built the ark?', 'Noah', ['Moses', 'Abraham', 'David'], 'Genesis 6:14\u201322'],
        ['Who defeated Goliath?', 'David', ['Saul', 'Samson', 'Jonathan'], '1 Samuel 17'],
        ['Where was Jesus born?', 'Bethlehem', ['Nazareth', 'Jerusalem', 'Capernaum'], 'Matthew 2:1'],
        ['Who was the first man God created?', 'Adam', ['Noah', 'Abel', 'Cain'], 'Genesis 2:7, 19'],
        ['How many apostles did Jesus choose?', 'Twelve', ['Seven', 'Ten', 'Forty'], 'Luke 6:13'],
        ['Who was swallowed by a great fish?', 'Jonah', ['Peter', 'Elijah', 'Paul'], 'Jonah 1:17'],
        ['What is the first book of the Bible?', 'Genesis', ['Exodus', 'Matthew', 'Psalms'], 'Genesis 1:1'],
        ['Who led Israel out of Egypt?', 'Moses', ['Joshua', 'Aaron', 'Joseph'], 'Exodus 3:10'],
        ['Who was the mother of Jesus?', 'Mary', ['Martha', 'Elizabeth', 'Sarah'], 'Luke 1:30\u201331'],
        ['Who was thrown into the den of lions?', 'Daniel', ['Jeremiah', 'Samson', 'Elisha'], 'Daniel 6:16'],
        ['In how many days did God create everything before He rested?', 'Six', ['Three', 'Seven', 'Ten'], 'Genesis 2:2'],
        ['What did God give Moses on Mount Sinai?', 'Tables of stone with the commandments', ['A golden crown', 'The ark of Noah', 'A sling and five stones'], 'Exodus 31:18']
      ],
      medium: [
        ['Who interpreted Pharaoh\u2019s dreams?', 'Joseph', ['Daniel', 'Moses', 'Jacob'], 'Genesis 41'],
        ['Who led Israel after Moses died?', 'Joshua', ['Caleb', 'Aaron', 'Gideon'], 'Joshua 1:1\u20132'],
        ['Which disciple walked on the water?', 'Peter', ['John', 'Andrew', 'Thomas'], 'Matthew 14:29'],
        ['What was Matthew\u2019s work before he followed Jesus?', 'Tax collector', ['Fisherman', 'Tentmaker', 'Physician'], 'Matthew 9:9; 10:3'],
        ['How many books are in the New Testament?', '27', ['39', '66', '24'], 'Matthew to Revelation'],
        ['Who was Abraham\u2019s son of promise?', 'Isaac', ['Ishmael', 'Jacob', 'Esau'], 'Genesis 21:3'],
        ['On the road to which city did Saul meet Jesus?', 'Damascus', ['Jericho', 'Emmaus', 'Antioch'], 'Acts 9:3\u20135'],
        ['What was the first miracle of Jesus?', 'Turning water into wine', ['Feeding the five thousand', 'Calming the storm', 'Raising Lazarus'], 'John 2:11'],
        ['How many days had Lazarus been in the grave?', 'Four', ['One', 'Three', 'Seven'], 'John 11:39'],
        ['Who climbed a sycomore tree to see Jesus?', 'Zacchaeus', ['Nicodemus', 'Bartimaeus', 'Philip'], 'Luke 19:4'],
        ['Who asked God for a sign with a fleece of wool?', 'Gideon', ['Samuel', 'Elijah', 'Hezekiah'], 'Judges 6:37'],
        ['Which queen risked her life to save the Jews?', 'Esther', ['Vashti', 'Jezebel', 'Bathsheba'], 'Esther 4:16']
      ],
      hard: [
        ['Who lived 969 years?', 'Methuselah', ['Adam', 'Enoch', 'Jared'], 'Genesis 5:27'],
        ['Which king of Salem blessed Abram?', 'Melchizedek', ['Abimelech', 'Chedorlaomer', 'Balak'], 'Genesis 14:18\u201319'],
        ['Who was chosen to take the place of Judas?', 'Matthias', ['Barnabas', 'Stephen', 'Silas'], 'Acts 1:26'],
        ['Which left-handed judge defeated King Eglon?', 'Ehud', ['Othniel', 'Jephthah', 'Shamgar'], 'Judges 3:15\u201322'],
        ['Who fell from a window while Paul was preaching?', 'Eutychus', ['Onesimus', 'Tychicus', 'Trophimus'], 'Acts 20:9'],
        ['On which island was John when he received the Revelation?', 'Patmos', ['Cyprus', 'Crete', 'Melita'], 'Revelation 1:9'],
        ['What is the shortest book of the Old Testament?', 'Obadiah', ['Haggai', 'Nahum', 'Malachi'], 'It has only one chapter'],
        ['Who was Timothy\u2019s grandmother?', 'Lois', ['Eunice', 'Lydia', 'Priscilla'], '2 Timothy 1:5'],
        ['Who was the wife of the prophet Hosea?', 'Gomer', ['Keturah', 'Zipporah', 'Abigail'], 'Hosea 1:3'],
        ['Where were the disciples first called Christians?', 'Antioch', ['Jerusalem', 'Ephesus', 'Corinth'], 'Acts 11:26'],
        ['Which king saw the handwriting on the wall?', 'Belshazzar', ['Nebuchadnezzar', 'Darius', 'Cyrus'], 'Daniel 5:1\u20135'],
        ['Who was the king\u2019s cupbearer who rebuilt the wall of Jerusalem?', 'Nehemiah', ['Ezra', 'Zerubbabel', 'Mordecai'], 'Nehemiah 1:11']
      ]
    };

    const startTrivia = () => {
      titleEl.textContent = 'Bible Trivia Challenge';
      const levels = [
        { key: 'easy', name: 'Easy', note: 'well-known stories', icon: 'fa-seedling' },
        { key: 'medium', name: 'Medium', note: 'for regular readers', icon: 'fa-book-open' },
        { key: 'hard', name: 'Hard', note: 'for Bible scholars', icon: 'fa-fire' }
      ];
      const menu = () => { subEl.textContent = 'Choose a level. 10 questions per round.'; levelMenu(levels, play); };
      const play = (level) => {
        subEl.textContent = `${level.name} level. Pick the correct answer.`;
        const items = gShuffle(TRIVIA[level.key]).slice(0, ROUND).map(([q, a, wrong, ref]) =>
          ({ prompt: gEsc(q), answer: a, options: gShuffle([a, ...wrong]), why: ref }));
        runRound(items, () => play(level), menu);
      };
      menu();
    };

    /* ---------------- TRUE OR FALSE ---------------- */
    // [statement, is it true?, explanation]
    const FACTS = [
      ['Noah\u2019s ark came to rest on the mountains of Ararat.', true, 'Genesis 8:4'],
      ['Moses led the Israelites into the Promised Land.', false, 'Joshua led them in (Deuteronomy 34:4; Joshua 1:2).'],
      ['Jesus was born in Nazareth.', false, 'He was born in Bethlehem (Matthew 2:1).'],
      ['David kept sheep before he became king.', true, '1 Samuel 16:11'],
      ['The Bible says the forbidden fruit was an apple.', false, 'The kind of fruit is not named (Genesis 3:6).'],
      ['Jesus fed about five thousand men with five loaves and two fishes.', true, 'Matthew 14:17\u201321'],
      ['\u201CGod helps those who help themselves\u201D is a Bible verse.', false, 'This saying is not in the Bible.'],
      ['Jonah was in the fish three days and three nights.', true, 'Jonah 1:17'],
      ['Paul was one of the first twelve disciples.', false, 'He is not in the list of the twelve (Matthew 10:2\u20134).'],
      ['The Bible says there were exactly three wise men.', false, 'It names three gifts, not the number of men (Matthew 2:1, 11).'],
      ['The walls of Jericho fell after Israel marched around the city.', true, 'Joshua 6:20'],
      ['Peter denied Jesus three times.', true, 'Luke 22:61'],
      ['Samson defeated Goliath.', false, 'David did (1 Samuel 17).'],
      ['We are saved by grace through faith, not of works.', true, 'Ephesians 2:8\u20139'],
      ['Lot\u2019s wife became a pillar of salt.', true, 'Genesis 19:26'],
      ['Daniel was thrown into the fiery furnace.', false, 'It was Shadrach, Meshach and Abednego (Daniel 3).'],
      ['Judas betrayed Jesus for thirty pieces of silver.', true, 'Matthew 26:15'],
      ['Solomon asked God for great riches.', false, 'He asked for an understanding heart (1 Kings 3:9).'],
      ['Jesus rose again on the third day.', true, '1 Corinthians 15:4'],
      ['Abel killed his brother Cain.', false, 'Cain killed Abel (Genesis 4:8).'],
      ['Ruth came from the land of Moab.', true, 'Ruth 1:4']
    ];

    const startTrueFalse = () => {
      titleEl.textContent = 'True or False: Bible Edition';
      const play = () => {
        subEl.textContent = 'Decide whether each statement is true or false.';
        const items = gShuffle(FACTS).slice(0, ROUND).map(([s, t, why]) =>
          ({ prompt: gEsc(s), answer: t ? 'True' : 'False', options: ['True', 'False'], why }));
        runRound(items, play);
      };
      play();
    };

    /* ---------------- COMPLETE THE BIBLE VERSE (KJV) ---------------- */
    // [text with ___ , missing word, [wrong choices], reference]
    const BLANKS = [
      ['For God so loved the world, that he gave his only begotten ___.', 'Son', ['Child', 'Word', 'Lamb'], 'John 3:16'],
      ['The LORD is my shepherd; I shall not ___.', 'want', ['fear', 'fall', 'stray'], 'Psalm 23:1'],
      ['I can do all things through Christ which ___ me.', 'strengtheneth', ['loveth', 'keepeth', 'leadeth'], 'Philippians 4:13'],
      ['In the beginning God ___ the heaven and the earth.', 'created', ['formed', 'blessed', 'founded'], 'Genesis 1:1'],
      ['Trust in the LORD with all thine ___; and lean not unto thine own understanding.', 'heart', ['soul', 'mind', 'might'], 'Proverbs 3:5'],
      ['For all have sinned, and come short of the ___ of God.', 'glory', ['grace', 'law', 'love'], 'Romans 3:23'],
      ['For by grace are ye saved through ___.', 'faith', ['works', 'hope', 'prayer'], 'Ephesians 2:8'],
      ['I am the way, the ___, and the life.', 'truth', ['door', 'light', 'word'], 'John 14:6'],
      ['Thy word is a ___ unto my feet, and a light unto my path.', 'lamp', ['guide', 'star', 'shield'], 'Psalm 119:105'],
      ['They that wait upon the LORD shall renew their ___.', 'strength', ['joy', 'youth', 'hope'], 'Isaiah 40:31'],
      ['Come unto me, all ye that labour and are heavy laden, and I will give you ___.', 'rest', ['peace', 'joy', 'life'], 'Matthew 11:28'],
      ['Casting all your care upon him; for he ___ for you.', 'careth', ['prayeth', 'waiteth', 'worketh'], '1 Peter 5:7'],
      ['Now faith is the substance of things ___ for, the evidence of things not seen.', 'hoped', ['prayed', 'looked', 'asked'], 'Hebrews 11:1'],
      ['But seek ye first the ___ of God, and his righteousness.', 'kingdom', ['house', 'glory', 'will'], 'Matthew 6:33'],
      ['We love him, because he first ___ us.', 'loved', ['called', 'chose', 'saved'], '1 John 4:19'],
      ['Be still, and know that I am ___.', 'God', ['LORD', 'holy', 'near'], 'Psalm 46:10'],
      ['If any man be in Christ, he is a new ___.', 'creature', ['person', 'vessel', 'servant'], '2 Corinthians 5:17'],
      ['Ye are the ___ of the world.', 'light', ['salt', 'hope', 'joy'], 'Matthew 5:14']
    ];

    const startComplete = () => {
      titleEl.textContent = 'Complete the Verse';
      const levels = [
        { type: false, name: 'Choose', note: 'pick the word from four choices', icon: 'fa-list-ul' },
        { type: true, name: 'Type', note: 'type the missing word yourself', icon: 'fa-keyboard' }
      ];
      const menu = () => { subEl.textContent = 'How do you want to answer? Verses are from the KJV.'; levelMenu(levels, play); };
      const play = (mode) => {
        subEl.textContent = 'Fill in the missing word (KJV).';
        const items = gShuffle(BLANKS).slice(0, ROUND).map(([text, word, wrong, ref]) => ({
          prompt: `${gEsc(text).replace('___', '<span class="gm-blank"></span>')}<small class="gm-ref">${gEsc(ref)}</small>`,
          answer: word,
          options: mode.type ? null : gShuffle([word, ...wrong]),
          why: `${ref}: \u201C${text.replace('___', word)}\u201D`
        }));
        runRound(items, () => play(mode), menu);
      };
      menu();
    };

    /* ---------------- GUESS THE SONG ---------------- */
    // lyric snippets come from songs.js; chorus and refrain lines are never shown
    const plain = (s) => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim();

    // every run of 2-3 neighbouring verse lines that gives nothing away
    const snippetsOf = (song) => {
      const stanzas = song.lyrics.map(part => ({ chorus: part.chorus, lines: part.text.split('\n').map(l => l.trim()).filter(Boolean) }));
      const chorus = ' ' + plain(stanzas.filter(s => s.chorus).map(s => s.lines.join(' ')).join(' ')) + ' ';
      const seenIn = {};   // line -> number of stanzas it appears in (2+ means it is a refrain)
      stanzas.forEach(s => new Set(s.lines.map(plain)).forEach(l => { seenIn[l] = (seenIn[l] || 0) + 1; }));
      const title = plain(song.title.replace(/\(.*?\)/g, ''));
      const hook = title.split(' ').slice(0, 3).join(' ');   // the first words of a title are enough to give it away
      const safe = (line) => {
        const p = plain(line);
        return p && seenIn[p] === 1 && !chorus.includes(` ${p} `) && !` ${p} `.includes(` ${hook} `);
      };
      // 3 lines where possible, 2 for songs whose verses are mostly refrain
      const windows = (size) => stanzas.filter(s => !s.chorus).flatMap(({ lines }) =>
        lines.map((_, i) => lines.slice(i, i + size)).filter(part => part.length === size && part.every(safe)));
      const three = windows(3);
      return three.length ? three : windows(2);
    };

    const startSongGuess = () => {
      titleEl.textContent = 'Guess the Song';
      const levels = [
        { key: 'english', name: 'English', note: 'songs in English', icon: 'fa-music' },
        { key: 'bisaya', name: 'Bisaya', note: 'songs in Bisaya', icon: 'fa-guitar' }
      ];
      const menu = () => { subEl.textContent = 'Which songs would you like to guess?'; levelMenu(levels, play); };
      const play = (level) => {
        subEl.textContent = 'Read the lines from a verse, then pick the song title.';
        const songs = SONGS.filter(s => s.language === level.key);
        const playable = songs.map(s => ({ song: s, parts: snippetsOf(s) })).filter(x => x.parts.length);
        const items = gShuffle(playable).slice(0, 5).map(({ song, parts }) => ({
          prompt: gShuffle(parts)[0].map(gEsc).join('<br>'),
          answer: song.title,
          options: gShuffle([song.title, ...gShuffle(songs.filter(s => s.title !== song.title)).slice(0, 9).map(s => s.title)]),
          why: song.writer
        }));
        runRound(items, () => play(level), menu);
      };
      menu();
    };

    /* ---------------- SECRET GAMES (PIN) ---------------- */
    // ADMIN: this is the SHA-256 of the PIN, not the PIN itself. The starting PIN is 1234.
    // To change it, run this in the browser console on your site (replace 4821), then paste the result here:
    // crypto.subtle.digest('SHA-256', new TextEncoder().encode('4821')).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
    const SECRET_PIN_03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4 = '9642cc69668e22a357d0ae826b52dde2c54b15b2a4fa09c2555a9889cc713cad';
    const sha256 = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
      .map(x => x.toString(16).padStart(2, '0')).join('');

    const startSecret = () => {
      titleEl.textContent = 'Secret Games';
      subEl.textContent = 'Enter the PIN to continue.';
      body.onclick = null;
      body.innerHTML = `
        <form class="gm-type">
          <input type="password" class="form-input" inputmode="numeric" maxlength="12" placeholder="PIN" aria-label="PIN" autocomplete="off">
          <button type="submit" class="btn btn-primary btn-sm">Unlock</button>
        </form>
        <div class="gm-msg" role="alert"></div>`;
      const form = body.querySelector('form'), input = form.querySelector('input'), msg = body.querySelector('.gm-msg');
      input.focus({ preventScroll: true });
      form.onsubmit = async (e) => {
        e.preventDefault();
        if (!window.crypto || !crypto.subtle) { msg.textContent = 'Please open the site using https to use the PIN.'; return; }
        const ok = await sha256(input.value.trim()) === SECRET_PIN_03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4;
        if (!form.isConnected) return;   // player already left this screen
        if (ok) secretMenu();
        else { msg.textContent = 'Wrong PIN. Try again.'; input.value = ''; input.focus(); }
      };
    };

    const secretMenu = () => {
      titleEl.textContent = 'Secret Games';
      subEl.textContent = 'Choose a game.';
      levelMenu([{ name: 'Pinoy Henyo', note: 'guess the word on your forehead', icon: 'fa-brain', play: startHenyo }], g => g.play());
    };

    /* ---------------- PINOY HENYO ---------------- */

    const HENYO_WORDS = {
      tagalog: `
    adobo,sinigang,kare-kare,lechon,sisig,bulalo,
    crispy pata,lechon kawali,menudo,afritada,kaldereta,
    mechado,pinakbet,laing,bicol express,tortang talong,
    pancit canton,pancit bihon,pancit palabok,
    lumpiang shanghai,lumpiang sariwa,ukoy,tapsilog,
    tocilog,longsilog,bangsilog,arroz caldo,lugaw,
    champorado,taho,halo-halo,leche flan,turon,
    banana cue,camote cue,bibingka,puto bumbong,
    kutsinta,pichi-pichi,puto cheese,ensaymada,pandesal,
    hopia,polvoron,ube halaya,maja blanca,buko pandan,
    chicken inasal,ngohiong,siomai sa Tisa,puso,
    balbacua,humba,torta sa Argao,rosquillos,otap,
    masareal,budbud kabog,binignit,puto maya,sikwate,
    danggit,bakasi,

    lapis,ballpen,pambura,pantasa,papel,notebook,
    kwaderno,libro,aklat,folder,clearbook,cartolina,
    manila paper,pisara,whiteboard,marker,tisa,krayola,
    gunting,glue,stapler,paper clip,thumbtack,ruler,
    protractor,calculator,school bag,lunch box,tumbler,
    ID lace,ID card,school uniform,sapatos,medyas,
    mesa,upuan,armchair,blackboard eraser,projector,
    computer,keyboard,mouse,printer,scanner,speaker,
    charger,extension cord,headphones,USB flash drive,
    notebook cover,pencil case,water bottle,school bell,
    report card,attendance sheet,student handbook,

    office table,office chair,filing cabinet,bookshelf,
    laptop,computer monitor,photocopier,telephone,
    headset,laminator,binding machine,time card,
    attendance logbook,rubber stamp,stamp pad,envelope,
    bond paper,receipt,invoice,document tray,paper shredder,
    calendar,wall clock,meeting table,conference chair,
    router,modem,network cable,mouse pad,printer ink,
    ID printer,barcode scanner,extension cord,filing box,
    stapler remover,whiteboard marker,sticky notes,

    mesa,upuan,silya,kama,unan,kumot,aparador,
    estante,kabinet,sofa,sala set,telebisyon,
    remote control,pridyider,rice cooker,electric kettle,
    microwave,blender,toaster,plantsa,plantsahan,
    washing machine,electric fan,aircon,walis,basahan,
    balde,tabo,sandok,kaldero,kawali,kasero,
    plato,bowl,baso,kutsara,tinidor,kutsilyo,
    chopping board,bote,garapon,basurahan,doormat,
    kandado,susi,relo,lampara,flashlight,payong,
    toothbrush,toothpaste,sabon,shampoo,tuwalya,
    suklay,salamin,tsinelas,damit,pantalon,palda,
    medyas,bag,maleta,curtain,door mat,alarm clock,
    hanger,laundry basket,water jug,coffee maker,
    vacuum cleaner,dustpan,mop,trash bin,

    silid-aralan,aklatan,computer laboratory,
    principal's office,canteen,gymnasium,playground,
    ospital,simbahan,palengke,munisipyo,airport,
    Cebu City,Manila,Davao City,Bohol,Boracay,Palawan,
    Siargao,Baguio,Vigan,Intramuros,Magellan's Cross,
    Fort San Pedro,Kawasan Falls,Chocolate Hills,
    Mayon Volcano,Banaue Rice Terraces,Osmeña Peak,
    Temple of Leah,Moalboal,Oslob,Bantayan Island,
    Mactan Shrine,SM City Cebu,Ayala Center Cebu,

    Coco Martin,Vice Ganda,Kathryn Bernardo,
    Daniel Padilla,Marian Rivera,Dingdong Dantes,
    Anne Curtis,Sarah Geronimo,Regine Velasquez,
    Manny Pacquiao,Alden Richards,Maine Mendoza,
    Kim Chiu,Piolo Pascual,Bea Alonzo,
    John Lloyd Cruz,Michael V,Jose Manalo,
    Wally Bayola,Paulo Avelino,Joshua Garcia,
    Andrea Brillantes,Donny Pangilinan,
    Barbie Forteza,Enrique Gil,Heart Evangelista,

    aso,pusa,kalabaw,baka,kabayo,kambing,baboy,
    manok,itik,pato,ibon,agila,unggoy,usa,
    kuneho,daga,hamster,pagong,ahas,buwaya,
    palaka,paruparo,langgam,lamok,putakti,ipis,
    tutubi,tipaklong,pukyutan,kuhol,alimango,
    hipon,pusit,pating,balyena,dolphin,tilapia,
    bangus,galunggong,lapu-lapu
  `,

      english: `
    chicken adobo,pork sinigang,beef kare-kare,lechon,
    pork sisig,bulalo,crispy pata,lechon kawali,
    chicken inasal,pork barbecue,beef tapa,chicken afritada,
    pork menudo,beef caldereta,pancit canton,pancit bihon,
    pancit palabok,lumpiang shanghai,lumpiang sariwa,
    fried lumpia,arroz caldo,chicken sopas,champorado,
    halo-halo,leche flan,turon,banana cue,camote cue,
    bibingka,puto bumbong,cheese puto,kutsinta,pichi-pichi,
    maja blanca,buko pandan,ube halaya,ensaymada,pandesal,
    hopia,polvoron,ngohiong,siomai sa Tisa,balbacua,
    Cebu lechon,rosquillos,otap,masareal,budbud kabog,
    puto maya,danggit,bakasi,

    pencil,ballpen,eraser,pencil sharpener,ruler,
    notebook,textbook,workbook,folder,binder,clipboard,
    paper,construction paper,cartolina,manila paper,
    index card,sticky notes,whiteboard,blackboard,
    whiteboard marker,chalk,crayons,colored pencils,
    watercolor,paintbrush,scissors,glue,stapler,
    staple remover,paper clip,binder clip,push pin,
    calculator,protractor,compass,school bag,backpack,
    lunch box,water bottle,tumbler,student ID,ID lace,
    school uniform,desk,chair,teacher's table,
    projector,projector screen,computer,keyboard,mouse,
    printer,scanner,speaker,microphone,extension cord,
    headphones,USB flash drive,pencil case,school bell,
    report card,attendance sheet,school handbook,

    office desk,office chair,filing cabinet,bookshelf,
    computer monitor,laptop,desktop computer,keyboard,
    mouse pad,printer,photocopier,telephone,landline phone,
    headset,paper shredder,laminator,binding machine,
    time card,employee badge,attendance logbook,
    stamp pad,rubber stamp,envelope,bond paper,
    receipt,invoice,document tray,paper tray,calendar,
    wall clock,meeting table,conference chair,projector,
    router,modem,network cable,power strip,charger,
    filing box,printer ink,ID printer,barcode scanner,
    sticky notes,whiteboard marker,extension cord,

    dining table,sofa,bed,pillow,blanket,mattress,
    wardrobe,dresser,bookshelf,cabinet,drawer,
    television,remote control,refrigerator,freezer,
    rice cooker,electric kettle,microwave oven,blender,
    toaster,coffee maker,electric fan,air conditioner,
    washing machine,clothes dryer,flat iron,ironing board,
    vacuum cleaner,broom,mop,dustpan,bucket,dipper,
    trash bin,plate,bowl,glass,cup,mug,spoon,fork,
    knife,frying pan,cooking pot,saucepan,ladle,spatula,
    chopping board,food container,water jug,soap,shampoo,
    toothbrush,toothpaste,towel,comb,mirror,alarm clock,
    flashlight,umbrella,slippers,shoes,clothes hanger,
    laundry basket,doormat,door lock,house key,curtain,
    light bulb,wall fan,shoe rack,medicine cabinet,
    electric iron,water dispenser,blender,fruit basket,

    classroom,school library,computer laboratory,
    principal's office,canteen,gymnasium,playground,
    hospital,church,market,airport,shopping mall,
    Cebu City,Manila,Davao City,Bohol,Boracay,Palawan,
    Siargao,Baguio,Vigan,Intramuros,Magellan's Cross,
    Fort San Pedro,Kawasan Falls,Chocolate Hills,
    Mayon Volcano,Banaue Rice Terraces,Osmeña Peak,
    Temple of Leah,Moalboal,Oslob,Bantayan Island,
    Mactan Shrine,SM City Cebu,Ayala Center Cebu,

    Coco Martin,Vice Ganda,Kathryn Bernardo,
    Daniel Padilla,Marian Rivera,Dingdong Dantes,
    Anne Curtis,Sarah Geronimo,Regine Velasquez,
    Manny Pacquiao,Alden Richards,Maine Mendoza,
    Kim Chiu,Piolo Pascual,Bea Alonzo,
    John Lloyd Cruz,Michael V,Jose Manalo,
    Wally Bayola,Paulo Avelino,Joshua Garcia,
    Andrea Brillantes,Donny Pangilinan,
    Barbie Forteza,Enrique Gil,Heart Evangelista,

    dog,cat,carabao,cow,horse,goat,pig,chicken,
    duck,bird,eagle,monkey,deer,rabbit,rat,hamster,
    turtle,snake,crocodile,frog,butterfly,ant,mosquito,
    wasp,cockroach,dragonfly,grasshopper,bee,snail,
    crab,shrimp,squid,shark,whale,dolphin,tilapia,
    milkfish,grouper,goldfish,parrot,owl,peacock,
    penguin,elephant,lion,tiger,bear,zebra,giraffe
  `,

      bisaya: `
    lechon Cebu,ngohiong,puso,siomai sa Tisa,
    balbacua,humba,kinilaw nga isda,sutukil,
    torta sa Argao,rosquillos,otap,masareal,
    budbud kabog,puto maya,sikwate,danggit,bakasi,
    sinugbang baboy,inasal nga manok,binignit,

    lapis,ballpen,pambura,notebook,libro,kwaderno,
    folder,gunting,stapler,school bag,tumbler,
    lamesa,lingkuranan,computer,keyboard,mouse,
    printer,charger,extension cord,

    katre,unlan,kumot,aparador,estante,kabinet,
    sofa,telebisyon,pridyider,rice cooker,
    electric fan,washing machine,plantsa,walis,
    basahan,balde,tabo,plato,baso,kutsara,tinidor,
    kutsilyo,sandok,kaldero,kawali,sabon,tuwalya,
    suklay,salamin,tsinelas,susi,payong,

    Cebu City,Mandaue City,Lapu-Lapu City,Talisay City,
    Bohol,Bantayan Island,Malapascua,Moalboal,
    Oslob,Carcar,Argao,Simala,Kawasan Falls,

    Coco Martin,Vice Ganda,Kathryn Bernardo,
    Marian Rivera,Dingdong Dantes,Manny Pacquiao,

    iro,iring,kalabaw,baka,kabayo,kanding,baboy,
    manok,itik,iring,unggoy,koneho,daga,
    baki,langgam,alibangbang,kuhol,alimango,
    hipon,pusit,pagong,ahas,iro
  `
    };

    const henyoDecks = {};   // no word repeats until the whole list has been used
    let henyoMinutes = 2;    // last duration picked, kept for the next round

    const startHenyo = () => {
      titleEl.textContent = 'Pinoy Henyo';
      const levels = [
        { key: 'tagalog', name: 'Tagalog', note: 'mga salitang Tagalog', icon: 'fa-comment' },
        { key: 'english', name: 'English', note: 'English words', icon: 'fa-comment' },
        { key: 'bisaya', name: 'Bisaya', note: 'mga pulong sa Bisaya', icon: 'fa-comment' }
      ];
      const menu = () => { subEl.textContent = 'Choose a language.'; levelMenu(levels, ready); };

      const ready = (level) => {
        subEl.textContent = 'The guesser holds the phone on their forehead, screen facing the team.';
        body.innerHTML = `
          <p>Team answers only <b>Oo</b>, <b>Hindi</b> or <b>Pwede</b>.</p>
          <label class="form-label" for="phMinutes">Game duration</label>
          <select id="phMinutes" class="form-select">${Array.from({ length: 10 }, (_, i) => i + 1).map(m =>
          `<option value="${m}" ${m === henyoMinutes ? 'selected' : ''}>${m} minute${m > 1 ? 's' : ''}</option>`).join('')}</select>
          <div class="quiz-actions"><button type="button" class="btn btn-primary" data-act="go"><i class="fa-solid fa-play"></i> Start</button></div>`;
        body.onclick = (e) => {
          if (!e.target.closest('[data-act="go"]')) return;
          henyoMinutes = +body.querySelector('#phMinutes').value;
          body.onclick = null;
          body.innerHTML = '';
          startCountdown(() => play(level));
        };
      };

      const play = (level) => {
        const deck = henyoDecks[level.key] || (henyoDecks[level.key] = []);
        const next = () => {
          if (!deck.length) deck.push(...gShuffle(HENYO_WORDS[level.key].split(',')));
          return deck.pop();
        };
        const end = Date.now() + henyoMinutes * 60000;
        let word = next(), score = 0;
        const clock = () => {
          const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
          return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        };
        const draw = () => {
          body.innerHTML = `
            <div class="quiz-progress"><span>Time: <b id="phTime">${clock()}</b></span><span class="quiz-score-live">Correct: ${score}</span></div>
            <div class="ph-word">${gEsc(word)}</div>
            <div class="quiz-actions">
              <button type="button" class="btn btn-secondary" data-act="pass"><i class="fa-solid fa-forward"></i> Pass</button>
              <button type="button" class="btn btn-primary" data-act="got"><i class="fa-solid fa-check"></i> Correct</button>
            </div>`;
        };
        const finish = () => {
          beep(300, 0.6, 0.25, 'square');
          body.innerHTML = `
            <div class="quiz-result">
              <div class="quiz-result-score">${score}</div>
              <p>Time's up! Words guessed: ${score}. Last word: <b>${gEsc(word)}</b></p>
              <div class="quiz-actions">
                <button type="button" class="btn btn-primary" data-act="again">Play Again</button>
                <button type="button" class="btn btn-secondary" data-act="menu">Change language</button>
              </div>
            </div>`;
          body.onclick = (e) => {
            const b = e.target.closest('button');
            if (b) b.dataset.act === 'again' ? ready(level) : menu();
          };
        };
        const tick = () => {
          if (Date.now() >= end) return finish();
          document.getElementById('phTime').textContent = clock();
          later(tick, 250);
        };
        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b || Date.now() >= end) return;
          if (b.dataset.act === 'got') score++;
          word = next();
          draw();
        };
        draw();
        tick();
      };
      menu();
    };

    /* ---------------- open / close ---------------- */
    const games = { scramble: startScramble, memory: startMemory, whoami: startWho, sort: startSort, trivia: startTrivia, truefalse: startTrueFalse, complete: startComplete, jeopardy: startJeopardy, wheel: startWheel, songguess: startSongGuess, secret: startSecret };

    listModal.querySelectorAll('.game-card[data-game]').forEach(card => {
      card.addEventListener('click', () => {
        timers.forEach(clearTimeout); timers = [];
        games[card.dataset.game]();
        listModal.classList.remove('active');
        playModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        playModal.querySelector('.modal-window').scrollTop = 0;
      });
    });

    const stopPlay = () => {
      timers.forEach(clearTimeout); timers = []; body.onclick = null;
      document.querySelectorAll('.cd-overlay').forEach(e => e.remove());
    };

    // leave the current game and show the games list again
    const backToList = () => {
      stopPlay();
      playModal.classList.remove('active');
      listModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    document.getElementById('gamePlayBack').addEventListener('click', backToList);
    document.getElementById('gamePlayClose').addEventListener('click', backToList);
    playModal.addEventListener('click', (e) => { if (e.target === playModal) backToList(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && playModal.classList.contains('active')) backToList();
    });
  })();
  /* ==========================================================================
     DISABLE RIGHT-CLICK, IMAGE DRAGGING AND COMMON SAVE SHORTCUTS
     ========================================================================== */
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });

  /* ==========================================================================
   CHURCH SONGS (list modal + lyrics modal + image/text download)
   ========================================================================== */
  const songsModal = document.getElementById('songsModal');
  const lyricsModal = document.getElementById('lyricsModal');


  if (songsModal && lyricsModal && typeof SONGS !== 'undefined') {
    const listEl = document.getElementById('songsList');
    const searchEl = document.getElementById('songSearch');
    const emptyEl = document.getElementById('songsEmpty');
    const countEl = document.getElementById('songsCount');
    const filterBtns = document.querySelectorAll('#songFilters .gallery-filter-btn');
    let songLang = 'all';
    let currentSong = null;

    const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const langLabel = (l) => (l === 'bisaya' ? 'Bisaya' : 'English');
    const lyricsText = (s) => s.lyrics.map(l => l.text).join('\n\n');
    const fileName = (s) => s.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'song';
    /* ---------- lyrics text size (A- / A+) ---------- */
    const SIZE_KEY = 'sgc_lyrics_scale';
    const SIZE_STEPS = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];
    const smallerBtn = document.getElementById('lyricsSmaller');
    const largerBtn = document.getElementById('lyricsLarger');
    const sizeVal = document.getElementById('lyricsSizeVal');
    const lyricsBodyEl = document.getElementById('lyricsBody');

    let sizeIndex = 2;   // 100%
    try {
      const saved = parseFloat(localStorage.getItem(SIZE_KEY));
      const found = SIZE_STEPS.indexOf(saved);
      if (found !== -1) sizeIndex = found;
    } catch (e) { }

    const applySize = () => {
      const scale = SIZE_STEPS[sizeIndex];
      lyricsBodyEl.style.setProperty('--lyrics-scale', scale);
      sizeVal.textContent = Math.round(scale * 100) + '%';
      smallerBtn.disabled = sizeIndex === 0;
      largerBtn.disabled = sizeIndex === SIZE_STEPS.length - 1;
      try { localStorage.setItem(SIZE_KEY, String(scale)); } catch (e) { }
    };

    smallerBtn.addEventListener('click', () => { if (sizeIndex > 0) { sizeIndex--; applySize(); } });
    largerBtn.addEventListener('click', () => { if (sizeIndex < SIZE_STEPS.length - 1) { sizeIndex++; applySize(); } });
    applySize();
    /* ---------- 3D shelf ---------- */
    const NOMOTION = matchMedia('(prefers-reduced-motion: reduce)');
    let shelfList = [], idx = 0, busy = false, moved = false, drag = null, wheelAt = 0;
    const AUTO_MS = 1500;
    let autoT;
    const wrap = (v) => ((v % shelfList.length) + shelfList.length) % shelfList.length || 0;
    const paint = (dragging) => {
      const p = listEl.querySelector('.platter');
      if (!p) return;
      p.classList.toggle('dragging', !!dragging);
      const n = shelfList.length;
      const c = wrap(Math.round(idx));
      const reach = innerWidth > 1024 ? 3 : innerWidth > 640 ? 2 : 1;   // side albums per side
      p.querySelectorAll('.case').forEach((el, i) => {
        const d = wrap(i - idx + n / 2) - n / 2;   // shortest way round the loop
        const a = Math.abs(d), near = Math.min(a, 1), side = Math.sign(d);
        const o = Math.max(0, Math.min(1, reach + 1 - a)) * (1 - Math.min(a, 3) * .14);
        el.style.setProperty('--x', side * (near * .82 + Math.max(a - 1, 0) * .4));
        el.style.setProperty('--z', `${-near * 90 - a * 70}px`);
        el.style.setProperty('--ry', `${side * near * -42}deg`);
        el.style.setProperty('--s', 1.12 - near * .22);
        el.style.setProperty('--o', o);
        el.style.zIndex = 100 - Math.round(a * 2);
        el.style.visibility = o ? '' : 'hidden';
        el.classList.toggle('is-front', i === c);
      });
      const s = shelfList[c];
      const now = listEl.querySelector('.shelf-now');
      if (now) now.textContent = s ? `${s.title} \u2014 ${s.writer}` : '';
      const range = listEl.querySelector('.shelf-range');
      if (range) {
        range.value = c;
        const pct = n > 1 ? (c / (n - 1)) * 100 : 0;
        range.style.setProperty('--pct', `${pct}%`);
      }
    };

    /* auto-rotate: every move restarts the countdown */
    const paused = () => NOMOTION.matches || busy || !!drag || document.hidden ||
      !songsModal.classList.contains('active') ||
      (matchMedia('(hover: hover)').matches && listEl.matches(':hover')) ||
      !!listEl.querySelector(':focus-visible');
    const arm = () => {
      clearTimeout(autoT);
      autoT = setTimeout(() => (paused() ? arm() : go(idx + 1, true)), AUTO_MS);
    };
    const go = (v, auto) => {
      idx = wrap(Math.round(v));
      // screen readers hear manual moves only, not every automatic one
      listEl.querySelector('.shelf-now')?.setAttribute('aria-live', auto ? 'off' : 'polite');
      paint();
      arm();
    };
    listEl.addEventListener('pointerleave', arm);
    window.addEventListener('resize', () => paint());

    /* the "dive": a big disc whose centre hole grows until it is the whole screen */
    const diveEl = document.createElement('div');
    diveEl.className = 'disc dive-disc';
    document.body.appendChild(diveEl);
    const SC = [1.5, 5, 18, 60, 110];   // geometric steps feel like falling in
    const diveFrames = (dx, dy, s0) => [
      { transform: `translate(${dx}px,${dy}px) scale(${s0}) rotate(0deg)`, offset: 0 },
      ...SC.map((k, n) => ({ transform: `translate(0,0) scale(${k}) rotate(${(n + 1) * 110}deg)`, offset: [.35, .5, .65, .8, 1][n] }))
    ];
    const canAnimate = () => !NOMOTION.matches && !!diveEl.animate;

    /* ---------- list ---------- */
    const getList = () => {
      const q = searchEl.value.trim().toLowerCase();
      return SONGS
        .filter(s => (songLang === 'all' || s.language === songLang) &&
          (!q || [s.title, s.writer, lyricsText(s)].join(' ').toLowerCase().includes(q)))
        .sort((a, b) => a.title.localeCompare(b.title));
    };
    const renderList = () => {
      const list = getList();

      shelfList = list;
      listEl.classList.add('is-shelf');
      idx = Math.max(0, list.findIndex(s => currentSong && s.id === currentSong.id));
      listEl.innerHTML = list.length ? `
        <div class="shelf" tabindex="0" role="group" aria-label="Song shelf. Use arrow keys to browse, Enter to open.">
          <div class="platter enter">${list.map((s, i) => `
            <button type="button" class="case" data-id="${s.id}" data-i="${i}" tabindex="-1"  aria-label="${esc(s.title)}">
              <span class="disc"></span>
              <span class="sleeve">
                <span class="case-lang">${langLabel(s.language)}</span>
                <span class="case-title">${esc(s.title)}</span>
                <span class="case-writer">${esc(s.writer)}</span>
              </span>
            </button>`).join('')}</div>
        </div>
        <div class="shelf-now" aria-live="polite"></div>
        <div class="shelf-bar">
          <button type="button" class="shelf-step" data-step="-1" aria-label="Previous song">&lsaquo;</button>
          <input type="range" class="shelf-range" min="0" max="${list.length - 1}" value="${idx}" aria-label="Scrub through songs">
          <button type="button" class="shelf-step" data-step="1" aria-label="Next song">&rsaquo;</button>
        </div>` : '';
      paint();
      arm();

      emptyEl.style.display = list.length ? 'none' : 'block';
      countEl.textContent = `${list.length} song${list.length === 1 ? '' : 's'}`;
    };

    /* ---------- open / close ---------- */
    const swapOut = () => {
      lyricsModal.classList.remove('active');
      songsModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      listEl.querySelectorAll('.disc').forEach(d => { d.style.visibility = ''; });
    };

    const showList = async () => {
      if (busy) return;
      if (!lyricsModal.classList.contains('active') || !canAnimate()) return swapOut();
      busy = true;
      diveEl.style.display = 'block';
      swapOut();   // the growing hole hides the crossfade, then the disc shrinks away
      const fr = diveFrames(0, 0, 1).reverse().map((f, n, a) => ({ ...f, offset: 1 - f.offset }));
      fr.push({ transform: 'translate(0,0) scale(1) rotate(-110deg)', opacity: 0, offset: 1 });
      try { await diveEl.animate(fr, { duration: 900, easing: 'linear' }).finished; } catch (e) { }
      diveEl.style.display = 'none';
      busy = false;
    };

    const closeAllSongs = () => {
      songsModal.classList.remove('active');
      lyricsModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    const swapIn = () => {
      songsModal.classList.remove('active');   // swap modals, keep page scroll locked
      lyricsModal.classList.add('active');
      lyricsModal.querySelector('.modal-window').scrollTop = 0;
      document.body.style.overflow = 'hidden';
    };

    const openLyrics = async (id, caseEl) => {
      const s = SONGS.find(x => String(x.id) === String(id));
      if (!s || busy) return;
      currentSong = s;

      document.getElementById('lyricsMeta').textContent = langLabel(s.language);
      document.getElementById('lyricsTitle').textContent = s.title;
      document.getElementById('lyricsWriter').textContent = s.writer;

      const hasLyrics = s.lyrics.length > 0;
      document.getElementById('lyricsBody').innerHTML = hasLyrics
        ? s.lyrics.map(l => `<div class="stanza${l.chorus ? ' chorus' : ''}">${esc(l.text)}</div>`).join('')
        : '<p>Lyrics are not displayed for this song. Please use the link below.</p>';
      document.getElementById('lyricsActions').style.display = hasLyrics ? 'flex' : 'none';

      const linkEl = document.getElementById('lyricsLink');
      linkEl.style.display = s.link ? 'inline-flex' : 'none';
      if (s.link) linkEl.href = s.link;

      if (!caseEl || !canAnimate()) return swapIn();
      busy = true;
      try {
        const d = caseEl.querySelector('.disc');
        const roll = d.animate([{ transform: 'translateZ(-2px)' }, { transform: 'translateZ(-2px) translateX(60%) rotate(300deg)' }],
          { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
        await roll.finished;
        const r = d.getBoundingClientRect();
        d.style.visibility = 'hidden';
        roll.cancel();
        diveEl.style.display = 'block';
        const dive = diveEl.animate(diveFrames(r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight / 2, r.width / 220),
          { duration: 1300, easing: 'linear' });
        setTimeout(swapIn, 650);   // lyrics are waiting behind the hole
        await dive.finished;
      } catch (e) { swapIn(); }
      diveEl.style.display = 'none';
      busy = false;
    };

    document.querySelectorAll('.open-songs-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeMobileNav();
        showList();
        if (window.innerWidth > 820) setTimeout(() => searchEl.focus(), 250);
      });
    });

    listEl.addEventListener('click', (e) => {
      const step = e.target.closest('.shelf-step');
      if (step) return go(idx + Number(step.dataset.step));
      const c = e.target.closest('.case');
      if (!c || moved) return;
      if (Number(c.dataset.i) !== Math.round(idx)) go(Number(c.dataset.i));
      else openLyrics(c.dataset.id, c);
    });
    listEl.addEventListener('input', (e) => { if (e.target.matches('.shelf-range')) go(Number(e.target.value)); });
    listEl.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.shelf')) return;
      moved = false;
      drag = { x: e.clientX, i: idx };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) { idx = wrap(drag.i - dx / 80); paint(true); }
    });
    const endDrag = () => {
      if (drag && moved) go(idx);
      drag = null;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    listEl.addEventListener('wheel', (e) => {
      if (!e.target.closest('.shelf')) return;
      e.preventDefault();
      if (Date.now() - wheelAt < 110) return;
      wheelAt = Date.now();
      go(idx + Math.sign(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY));
    }, { passive: false });
    listEl.addEventListener('keydown', (e) => {
      if (!e.target.matches('.shelf')) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowUp') go(idx - 1);
      else if (k === 'ArrowRight' || k === 'ArrowDown') go(idx + 1);
      else if (k === 'Home') go(0);
      else if (k === 'End') go(shelfList.length - 1);
      else if (k === 'Enter' || k === ' ') { const c = listEl.querySelectorAll('.case')[Math.round(idx)]; if (c) openLyrics(c.dataset.id, c); }
      else return;
      e.preventDefault();
    });

    document.getElementById('songsModalClose').addEventListener('click', closeAllSongs);
    document.getElementById('lyricsModalClose').addEventListener('click', showList);
    document.getElementById('lyricsBackBtn').addEventListener('click', showList);
    lyricsModal.addEventListener('click', (e) => {
      if (e.target === lyricsModal) showList();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (lyricsModal.classList.contains('active')) showList();
      else if (songsModal.classList.contains('active')) closeAllSongs();
    });

    // songs that no longer match fade out first, then the shelf is rebuilt and fades in
    let fadeT;
    const refresh = () => {
      clearTimeout(fadeT);
      const ids = new Set(getList().map(s => String(s.id)));
      const gone = [...listEl.querySelectorAll('.case')].filter(c => !ids.has(c.dataset.id));
      gone.forEach(c => c.classList.add('fade-out'));
      if (!gone.length || NOMOTION.matches) return renderList();
      fadeT = setTimeout(renderList, 320);
    };
    searchEl.addEventListener('input', refresh);
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      songLang = btn.dataset.lang;
      refresh();
    }));

    /* ---------- downloads ---------- */
    const saveBlob = (blob, name) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    };

    document.getElementById('songTxtBtn').addEventListener('click', () => {
      if (!currentSong) return;
      const s = currentSong;
      const txt = `${s.title}\n${s.writer} (${langLabel(s.language)})\n\n${lyricsText(s)}\n\n— Saved by Grace Church`;
      saveBlob(new Blob([txt], { type: 'text/plain;charset=utf-8' }), `${fileName(s)}.txt`);
      showToast('Lyrics downloaded as a text file.', 'success');
    });

    document.getElementById('songCopyBtn').addEventListener('click', async () => {
      if (!currentSong) return;
      try {
        await navigator.clipboard.writeText(`${currentSong.title}\n\n${lyricsText(currentSong)}`);
        showToast('Lyrics copied to clipboard!', 'success');
      } catch (err) {
        showToast('Unable to copy automatically.', 'error');
      }
    });

    // Draws the lyrics onto a branded PNG (no extra library needed)
    const makeLyricsImage = async (s) => {
      try {
        await Promise.all([
          document.fonts.load('700 52px Cinzel'),
          document.fonts.load('400 32px Merriweather'),
          document.fonts.load('italic 400 32px Merriweather'),
          document.fonts.load('600 24px "Plus Jakarta Sans"')
        ]);
      } catch (e) { }

      const logo = await new Promise(res => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => res(null);
        i.src = (typeof LOGO_DATA !== 'undefined') ? LOGO_DATA : 'images/sgc logo.png';
      });

      const render = (useLogo) => {
        const W = 1080, P = 90, LH = 54, maxW = W - P * 2;
        const NAVY = cssVar('--navy-900', '#0a192f'), GOLD = cssVar('--gold-600', '#b89324'), SLATE = '#475569';
        const bodyFont = '400 32px Merriweather, Georgia, serif';
        const chorusFont = 'italic 400 32px Merriweather, Georgia, serif';
        const titleFont = '700 52px Cinzel, Georgia, serif';
        const c = document.createElement('canvas');
        const x = c.getContext('2d');

        const wrap = (text, font, w) => {
          x.font = font;
          const out = [];
          text.split('\n').forEach(p => {
            let line = '';
            p.split(' ').forEach(word => {
              const t = line ? line + ' ' + word : word;
              if (x.measureText(t).width > w && line) { out.push(line); line = word; } else line = t;
            });
            out.push(line);
          });
          return out;
        };

        const titleLines = wrap(s.title, titleFont, maxW);
        const blocks = s.lyrics.map(l => ({
          chorus: !!l.chorus,
          lines: wrap(l.text, l.chorus ? chorusFont : bodyFont, maxW - (l.chorus ? 30 : 0))
        }));

        const layout = (draw) => {
          let y = 60;
          x.textAlign = 'left';
          const brand = 'SAVED BY GRACE CHURCH';
          const brandFont = '700 28px Cinzel, Georgia, serif';
          const logoSize = 72, gap = 18;
          x.font = brandFont;
          const textW = x.measureText(brand).width;
          const showLogo = useLogo && logo;
          const groupW = (showLogo ? logoSize + gap : 0) + textW;
          const startX = (W - groupW) / 2;

          if (showLogo && draw) x.drawImage(logo, startX, y, logoSize, logoSize);
          if (draw) {
            x.font = brandFont;
            x.fillStyle = GOLD;
            x.fillText(brand, startX + (showLogo ? logoSize + gap : 0), y + logoSize / 2 + 10);
          }
          y += logoSize + 40;
          x.textAlign = 'center';
          titleLines.forEach(t => {
            y += 52;
            if (draw) { x.font = titleFont; x.fillStyle = NAVY; x.fillText(t, W / 2, y); }
            y += 12;
          });
          y += 24;
          if (draw) { x.font = '600 24px "Plus Jakarta Sans", sans-serif'; x.fillStyle = SLATE; x.fillText(`${s.writer}  •  ${langLabel(s.language)}`, W / 2, y); }
          y += 36;
          if (draw) { x.fillStyle = GOLD; x.fillRect(W / 2 - 60, y, 120, 3); }
          y += 70;
          x.textAlign = 'left';
          blocks.forEach(b => {
            if (draw && b.chorus) { x.fillStyle = GOLD; x.fillRect(P, y - 32, 4, b.lines.length * LH - 4); }
            b.lines.forEach(t => {
              if (draw) { x.font = b.chorus ? chorusFont : bodyFont; x.fillStyle = NAVY; x.fillText(t, P + (b.chorus ? 30 : 0), y); }
              y += LH;
            });
            y += 34;
          });
          y += 10;
          if (draw) {
            x.textAlign = 'center'; x.font = '600 22px "Plus Jakarta Sans", sans-serif'; x.fillStyle = SLATE;
            x.fillText('Saved by Grace Church  •  L. Abellar St., Pasil, Cebu City', W / 2, y);
          }
          y += 42;
          if (draw) {
            x.textAlign = 'center'; x.font = '700 26px "Plus Jakarta Sans", sans-serif'; x.fillStyle = GOLD;
            x.fillText('savedbygracepasil.com', W / 2, y);
          }
          return y + 70;
        };

        const H = layout(false);
        c.width = W; c.height = H;
        x.fillStyle = '#fffdfa'; x.fillRect(0, 0, W, H);
        x.fillStyle = GOLD; x.fillRect(0, 0, W, 12); x.fillRect(0, H - 12, W, 12);
        layout(true);
        return new Promise(res => c.toBlob(res, 'image/png'));   // throws if canvas is tainted
      };

      try { return await render(true); }
      catch (e) { return await render(false); }   // e.g. opened from file:// -> retry without logo
    };

    document.getElementById('songImageBtn').addEventListener('click', async () => {
      if (!currentSong) return;
      const btn = document.getElementById('songImageBtn');
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing...';
      try {
        const blob = await makeLyricsImage(currentSong);
        saveBlob(blob, `${fileName(currentSong)}.png`);
        showToast('Lyrics image saved to your device.', 'success');
      } catch (err) {
        showToast('Could not create the image. Please try again.', 'error');
      }
      btn.disabled = false;
      btn.innerHTML = original;
    });

    renderList();
  }

  // 1. Add your image paths here
  // Landscape images for desktop
  const desktopImages = [
    "images/wallpaper/pc/wall1.jpg",
    "images/wallpaper/pc/wall2.jpg",
    "images/wallpaper/pc/wall3.jpg",
    "images/wallpaper/pc/wall4.jpg",
    "images/wallpaper/pc/wall5.jpg",
  ];

  // Portrait images for mobile
  const mobileImages = [
    "images/wallpaper/cp/black.jpg",
    "images/wallpaper/cp/black2.jpg",
    "images/wallpaper/cp/gray.jpg",
    "images/wallpaper/cp/crown.jpg",
    "images/wallpaper/cp/crown2.jpg",
    "images/wallpaper/cp/blue.jpg",
    "images/wallpaper/cp/blue2.jpg",
    "images/wallpaper/cp/blue3.jpg",
  ];

  // Check if screen width is 768px or smaller (mobile/tablet)
  const isMobilePC = window.innerWidth <= 768;
  const activeList = isMobilePC ? mobileImages : desktopImages;

  // Pick a random image from the chosen list
  const randomImage = activeList[Math.floor(Math.random() * activeList.length)];

  // 3. Apply the darkened image to the container
  const heroElement = document.getElementById("splash-bg");
  heroElement.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${randomImage}')`;


});
