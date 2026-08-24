/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — script.js
   All dynamic behaviour: particles, typing, scroll-reveal,
   counters, skill bars, project filters, form, theme toggle
═══════════════════════════════════════════════════════════ */

'use strict';

/* ─── Helpers ─────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══════════════════════════════════════════════════════════
   1. THEME TOGGLE
═══════════════════════════════════════════════════════════ */
(function initTheme() {
  const html        = document.documentElement;
  const btn         = qs('#themeToggle');
  const icon        = qs('#themeIcon');
  const STORAGE_KEY = 'portfolio-theme';

  const saved = localStorage.getItem(STORAGE_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved ?? (prefersDark ? 'dark' : 'light');
  applyTheme(initial);

  btn?.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  function applyTheme(theme) {
    html.dataset.theme = theme;
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
})();

/* ═══════════════════════════════════════════════════════════
   2. NAVBAR — scroll shrink + active link highlighting
═══════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = qs('#navbar');
  const links     = qsa('.nav-link');
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  const sections  = qsa('section[id]');

  /* Scroll behaviour */
  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 20);

    /* Active link based on scroll position */
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.id;
    });
    links.forEach(link => {
      link.classList.toggle('active',
        link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile hamburger */
  hamburger?.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
    navLinks?.classList.toggle('open', open);
  });

  /* Close mobile menu on link click */
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
      navLinks?.classList.remove('open');
    });
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (!qs('.nav-container')?.contains(e.target)) {
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
      navLinks?.classList.remove('open');
    }
  });
})();

/* ═══════════════════════════════════════════════════════════
   3. PARTICLE CANVAS (hero background)
═══════════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = qs('#particleCanvas');
  if (!canvas || prefersReducedMotion()) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles, animId;

  const COUNT      = () => Math.min(Math.floor((W * H) / 12000), 90);
  const MAX_DIST   = 140;
  const SPEED      = 0.4;
  const MOUSE      = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    init();
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function init() {
    cancelAnimationFrame(animId);
    particles = Array.from({ length: COUNT() }, () => ({
      x:  rand(0, W), y: rand(0, H),
      vx: rand(-SPEED, SPEED), vy: rand(-SPEED, SPEED),
      r:  rand(1.2, 2.5),
    }));
    loop();
  }

  function getAccentColor() {
    return getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#6366f1';
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    const accent = getAccentColor();

    particles.forEach(p => {
      /* Move */
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      /* Mouse repulsion */
      const dx = p.x - MOUSE.x;
      const dy = p.y - MOUSE.y;
      const d  = Math.hypot(dx, dy);
      if (d < 80) {
        p.x += (dx / d) * 1.2;
        p.y += (dy / d) * 1.2;
      }

      /* Draw dot */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    /* Draw connecting lines */
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = (1 - d / MAX_DIST) * 0.2;
          ctx.lineWidth   = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    animId = requestAnimationFrame(loop);
  }

  /* Track mouse for repulsion */
  canvas.parentElement?.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    MOUSE.x = e.clientX - rect.left;
    MOUSE.y = e.clientY - rect.top;
  });
  canvas.parentElement?.addEventListener('mouseleave', () => {
    MOUSE.x = -9999; MOUSE.y = -9999;
  });

  /* ResizeObserver is more reliable than window resize for canvas */
  new ResizeObserver(resize).observe(canvas.parentElement ?? canvas);
  resize();

  /* Pause when tab is hidden */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animId);
    else loop();
  });
})();

/* ═══════════════════════════════════════════════════════════
   4. TYPED TEXT ANIMATION
═══════════════════════════════════════════════════════════ */
(function initTyped() {
  const el = qs('#typedText');
  if (!el) return;

  const words   = [
    'Full-Stack Developer',
    'UI/UX Enthusiast',
    'Open Source Contributor',
    'Problem Solver',
  ];

  const SPEED_TYPE   = 80;
  const SPEED_DELETE = 45;
  const PAUSE_END    = 1800;
  const PAUSE_START  = 400;

  let wordIdx  = 0;
  let charIdx  = 0;
  let deleting = false;

  if (prefersReducedMotion()) {
    el.textContent = words[0];
    return;
  }

  function tick() {
    const word    = words[wordIdx];
    const display = deleting
      ? word.substring(0, charIdx--)
      : word.substring(0, charIdx++);

    el.textContent = display;

    if (!deleting && charIdx > word.length) {
      deleting = true;
      setTimeout(tick, PAUSE_END);
      return;
    }
    if (deleting && charIdx < 0) {
      deleting  = false;
      charIdx   = 0;
      wordIdx   = (wordIdx + 1) % words.length;
      setTimeout(tick, PAUSE_START);
      return;
    }

    setTimeout(tick, deleting ? SPEED_DELETE : SPEED_TYPE);
  }

  setTimeout(tick, 800);
})();

/* ═══════════════════════════════════════════════════════════
   5. SCROLL REVEAL
═══════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  const els = qsa('.reveal');
  if (!els.length) return;

  if (prefersReducedMotion()) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  /* Stagger siblings inside the same parent */
  const parents = new Map();
  els.forEach(el => {
    const key = el.parentElement;
    if (!parents.has(key)) parents.set(key, []);
    parents.get(key).push(el);
  });
  parents.forEach(children => {
    children.forEach((el, i) => {
      el.style.transitionDelay = `${i * 80}ms`;
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════════════════════════
   6. ANIMATED NUMBER COUNTERS (About section)
═══════════════════════════════════════════════════════════ */
(function initCounters() {
  const numbers = qsa('.stat-number[data-target]');
  if (!numbers.length) return;

  function animateCount(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = prefersReducedMotion() ? 0 : 1500;
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = Math.floor(ease * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    if (duration === 0) { el.textContent = target; return; }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  numbers.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════════════════════════
   7. SKILL BAR ANIMATION
═══════════════════════════════════════════════════════════ */
(function initSkillBars() {
  const bars = qsa('.skill-bar-fill[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.width = (prefersReducedMotion() ? bar.dataset.width : bar.dataset.width) + '%';
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
})();

/* ═══════════════════════════════════════════════════════════
   8. PROJECT FILTER
═══════════════════════════════════════════════════════════ */
(function initProjectFilter() {
  const btns  = qsa('.filter-btn');
  const cards = qsa('.project-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      /* Update active button */
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const match = filter === 'all' || card.dataset.category === filter;

        if (match) {
          card.classList.remove('hidden');
          /* Re-trigger reveal animation with stagger */
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), i * 60);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════
   9. CONTACT FORM VALIDATION & SUBMISSION
═══════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form      = qs('#contactForm');
  const submitBtn = qs('#submitBtn');
  const success   = qs('#formSuccess');
  if (!form) return;

  const rules = {
    name:    { minLength: 2,   message: 'Name must be at least 2 characters.' },
    email:   { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email.' },
    subject: { minLength: 3,   message: 'Subject must be at least 3 characters.' },
    message: { minLength: 10,  message: 'Message must be at least 10 characters.' },
  };

  function validateField(input) {
    const rule  = rules[input.name];
    const err   = input.closest('.form-group')?.querySelector('.form-error');
    let   valid = true;
    let   msg   = '';

    if (!input.value.trim()) {
      valid = false; msg = `${capitalize(input.name)} is required.`;
    } else if (rule?.pattern && !rule.pattern.test(input.value.trim())) {
      valid = false; msg = rule.message;
    } else if (rule?.minLength && input.value.trim().length < rule.minLength) {
      valid = false; msg = rule.message;
    }

    input.classList.toggle('invalid', !valid);
    if (err) err.textContent = valid ? '' : msg;
    return valid;
  }

  /* Live validation on blur */
  qsa('input, textarea', form).forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(input);
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    /* Validate all fields */
    const inputs = qsa('input, textarea', form);
    const allValid = inputs.map(validateField).every(Boolean);
    if (!allValid) return;

    /* Simulate async submission */
    setBtnLoading(true);
    await delay(1400);
    setBtnLoading(false);

    form.reset();
    inputs.forEach(el => el.classList.remove('invalid'));
    if (success) {
      success.hidden = false;
      setTimeout(() => { success.hidden = true; }, 5000);
    }
  });

  function setBtnLoading(loading) {
    if (!submitBtn) return;
    const text = submitBtn.querySelector('.btn-text');
    const spin = submitBtn.querySelector('.btn-loading');
    submitBtn.disabled = loading;
    if (text) text.hidden  = loading;
    if (spin) spin.hidden  = !loading;
  }

  function delay(ms) { return new Promise(res => setTimeout(res, ms)); }
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
})();

/* ═══════════════════════════════════════════════════════════
   10. BACK-TO-TOP BUTTON
═══════════════════════════════════════════════════════════ */
(function initBackTop() {
  const btn = qs('#backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    const show = window.scrollY > 400;
    btn.hidden = !show;
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  });
})();

/* ═══════════════════════════════════════════════════════════
   11. FOOTER YEAR
═══════════════════════════════════════════════════════════ */
(function initYear() {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ═══════════════════════════════════════════════════════════
   12. SMOOTH HOVER TILT on project cards
═══════════════════════════════════════════════════════════ */
(function initCardTilt() {
  if (prefersReducedMotion()) return;

  qsa('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = -dy * 5;
      const rotY   =  dx * 5;
      card.style.transform     = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
      card.style.transition    = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s cubic-bezier(.4,0,.2,1)';
    });
  });
})();

/* ═══════════════════════════════════════════════════════════
   13. ACTIVE NAV LINK UNDERLINE ON CLICK (instant feedback)
═══════════════════════════════════════════════════════════ */
(function initNavClick() {
  qsa('.nav-link').forEach(link => {
    link.addEventListener('click', function () {
      qsa('.nav-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });
})();
