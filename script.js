/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — script.js   (Saleh — BI Engineer)
═══════════════════════════════════════════════════════════ */
'use strict';

const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── 1. THEME TOGGLE ────────────────────────────────────── */
(function initTheme() {
  const html = document.documentElement;
  const btn  = qs('#themeToggle');
  const icon = qs('#themeIcon');
  const KEY  = 'portfolio-theme';

  const saved      = localStorage.getItem(KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved ?? (prefersDark ? 'dark' : 'light'));

  btn?.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(KEY, next);
  });

  function applyTheme(t) {
    html.dataset.theme = t;
    if (icon) icon.textContent = t === 'dark' ? '☀️' : '🌙';
  }
})();

/* ─── 2. NAVBAR ──────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = qs('#navbar');
  const links     = qsa('.nav-link');
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  const sections  = qsa('section[id]');

  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 20);

    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach(l =>
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`)
    );
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  hamburger?.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
    navLinks?.classList.toggle('open', open);
  });

  links.forEach(l => l.addEventListener('click', () => {
    hamburger?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
    navLinks?.classList.remove('open');
  }));

  document.addEventListener('click', e => {
    if (!qs('.nav-container')?.contains(e.target)) {
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
      navLinks?.classList.remove('open');
    }
  });
})();

/* ─── 3. PARTICLE CANVAS ─────────────────────────────────── */
(function initParticles() {
  const canvas = qs('#particleCanvas');
  if (!canvas || prefersReducedMotion()) return;

  const ctx    = canvas.getContext('2d');
  let W, H, particles, animId;

  const MAX_DIST = 130;
  const SPEED    = 0.35;
  const MOUSE    = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    init();
  }

  function rand(a, b) { return Math.random() * (b - a) + a; }

  function init() {
    cancelAnimationFrame(animId);
    const count = Math.min(Math.floor((W * H) / 14000), 80);
    particles = Array.from({ length: count }, () => ({
      x: rand(0, W), y: rand(0, H),
      vx: rand(-SPEED, SPEED), vy: rand(-SPEED, SPEED),
      r: rand(1, 2.2),
    }));
    loop();
  }

  function getAccent() {
    return getComputedStyle(document.documentElement)
      .getPropertyValue('--accent').trim() || '#06b6d4';
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    const accent = getAccent();

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      const dx = p.x - MOUSE.x, dy = p.y - MOUSE.y;
      const d  = Math.hypot(dx, dy);
      if (d < 80) { p.x += (dx / d) * 1.5; p.y += (dy / d) * 1.5; }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.5;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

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
          ctx.globalAlpha = (1 - d / MAX_DIST) * 0.18;
          ctx.lineWidth   = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    animId = requestAnimationFrame(loop);
  }

  canvas.parentElement?.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    MOUSE.x = e.clientX - r.left;
    MOUSE.y = e.clientY - r.top;
  });
  canvas.parentElement?.addEventListener('mouseleave', () => {
    MOUSE.x = -9999; MOUSE.y = -9999;
  });

  new ResizeObserver(resize).observe(canvas.parentElement ?? canvas);
  resize();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animId);
    else loop();
  });
})();

/* ─── 4. TYPED TEXT ─────────────────────────────────────── */
(function initTyped() {
  const el = qs('#typedText');
  if (!el) return;

  const words = [
    'Business Intelligence Engineer',
    'Data Pipeline Architect',
    'Dashboard & Viz Expert',
    'SQL Power User',
    'dbt Practitioner',
  ];

  if (prefersReducedMotion()) { el.textContent = words[0]; return; }

  const TYPE_MS   = 75;
  const DELETE_MS = 40;
  const PAUSE_END = 2000;
  const PAUSE_NEW = 350;

  let wIdx = 0, cIdx = 0, del = false;

  function tick() {
    const word    = words[wIdx];
    el.textContent = del ? word.substring(0, cIdx--) : word.substring(0, cIdx++);

    if (!del && cIdx > word.length) {
      del = true;
      setTimeout(tick, PAUSE_END);
      return;
    }
    if (del && cIdx < 0) {
      del = false; cIdx = 0;
      wIdx = (wIdx + 1) % words.length;
      setTimeout(tick, PAUSE_NEW);
      return;
    }

    setTimeout(tick, del ? DELETE_MS : TYPE_MS);
  }

  setTimeout(tick, 1000);
})();

/* ─── 5. SCROLL REVEAL ──────────────────────────────────── */
(function initScrollReveal() {
  const els = qsa('.reveal');
  if (!els.length) return;

  if (prefersReducedMotion()) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const parents = new Map();
  els.forEach(el => {
    const key = el.parentElement;
    if (!parents.has(key)) parents.set(key, []);
    parents.get(key).push(el);
  });
  parents.forEach(children =>
    children.forEach((el, i) => { el.style.transitionDelay = `${i * 75}ms`; })
  );

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => obs.observe(el));
})();

/* ─── 6. ANIMATED COUNTERS ──────────────────────────────── */
(function initCounters() {
  const nums = qsa('.stat-number[data-target]');
  if (!nums.length) return;

  function animate(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = prefersReducedMotion() ? 0 : 1400;
    const start    = performance.now();

    function step(now) {
      const t = Math.min((now - start) / duration, 1);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(e * target);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    if (!duration) { el.textContent = target; return; }
    requestAnimationFrame(step);
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animate(e.target); obs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  nums.forEach(el => obs.observe(el));
})();

/* ─── 7. SKILL BARS ─────────────────────────────────────── */
(function initSkillBars() {
  const bars = qsa('.skill-bar-fill[data-width]');
  if (!bars.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.width + '%';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(b => obs.observe(b));
})();

/* ─── 8. PROJECT FILTER ─────────────────────────────────── */
(function initProjectFilter() {
  const btns  = qsa('.filter-btn');
  const cards = qsa('.project-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    cards.forEach((card, i) => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) {
        card.classList.remove('hidden');
        card.classList.remove('visible');
        setTimeout(() => card.classList.add('visible'), i * 55);
      } else {
        card.classList.add('hidden');
      }
    });
  }));
})();

/* ─── 9. CONTACT FORM ───────────────────────────────────── */
(function initContactForm() {
  const form    = qs('#contactForm');
  const submit  = qs('#submitBtn');
  const success = qs('#formSuccess');
  if (!form) return;

  const rules = {
    name:    { min: 2,   msg: 'Name must be at least 2 characters.' },
    email:   { re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Please enter a valid email.' },
    subject: { min: 3,   msg: 'Subject must be at least 3 characters.' },
    message: { min: 10,  msg: 'Message must be at least 10 characters.' },
  };

  function validate(input) {
    const rule = rules[input.name];
    const err  = input.closest('.form-group')?.querySelector('.form-error');
    let ok = true, msg = '';

    if (!input.value.trim()) {
      ok = false; msg = `${cap(input.name)} is required.`;
    } else if (rule?.re && !rule.re.test(input.value.trim())) {
      ok = false; msg = rule.msg;
    } else if (rule?.min && input.value.trim().length < rule.min) {
      ok = false; msg = rule.msg;
    }

    input.classList.toggle('invalid', !ok);
    if (err) err.textContent = ok ? '' : msg;
    return ok;
  }

  qsa('input, textarea', form).forEach(input => {
    input.addEventListener('blur', () => validate(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validate(input);
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const inputs   = qsa('input, textarea', form);
    const allValid = inputs.map(validate).every(Boolean);
    if (!allValid) return;

    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setLoading(false);

    form.reset();
    inputs.forEach(el => el.classList.remove('invalid'));
    if (success) {
      success.hidden = false;
      setTimeout(() => { success.hidden = true; }, 5000);
    }
  });

  function setLoading(loading) {
    if (!submit) return;
    const t = submit.querySelector('.btn-text');
    const s = submit.querySelector('.btn-loading');
    submit.disabled = loading;
    if (t) t.hidden = loading;
    if (s) s.hidden = !loading;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
})();

/* ─── 10. BACK TO TOP ───────────────────────────────────── */
(function initBackTop() {
  const btn = qs('#backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => { btn.hidden = window.scrollY < 400; }, { passive: true });
  btn.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  );
})();

/* ─── 11. FOOTER YEAR ───────────────────────────────────── */
(function() {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ─── 12. CARD TILT ─────────────────────────────────────── */
(function initCardTilt() {
  if (prefersReducedMotion()) return;

  qsa('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      card.style.transform  = `perspective(900px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg) translateY(-6px)`;
      card.style.transition = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s cubic-bezier(.4,0,.2,1)';
    });
  });
})();

/* ─── 13. NAV CLICK ACTIVE ──────────────────────────────── */
(function() {
  qsa('.nav-link').forEach(link => link.addEventListener('click', function() {
    qsa('.nav-link').forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  }));
})();
