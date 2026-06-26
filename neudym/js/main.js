'use strict';

/* ══════════════════════════════════════════
   1. THEME — dark / light mode
   ══════════════════════════════════════════ */
(function initTheme() {
  const KEY = 'ndym-theme';
  const root = document.documentElement;

  // Persist + respect system preference
  function getStored() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }
  function setStored(t) {
    try { localStorage.setItem(KEY, t); } catch {}
  }
  function getPreferred() {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  const saved = getStored() || getPreferred();
  root.setAttribute('data-theme', saved);

  // Wire all toggle buttons (present on every page)
  function wireToggles() {
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        setStored(next);
        updateNavbarTheme();
      });
    });
  }

  // Navbar needs different text colors in light mode
  function updateNavbarTheme() {
    const isLight = root.getAttribute('data-theme') === 'light';
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    nav.classList.toggle('light-mode', isLight);
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireToggles();
    updateNavbarTheme();
  });
})();

/* ══════════════════════════════════════════
   2. PAGE TRANSITION
   ══════════════════════════════════════════ */
const _overlay = document.createElement('div');
_overlay.className = 'page-transition';
document.body.appendChild(_overlay);

function goTo(href) {
  _overlay.classList.remove('exit');
  _overlay.classList.add('enter');
  setTimeout(() => { window.location.href = href; }, 460);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || e.ctrlKey || e.metaKey) return;
  try { const u = new URL(href, location.href); if (u.origin !== location.origin) return; } catch { return; }
  e.preventDefault();
  goTo(href);
});
window.addEventListener('DOMContentLoaded', () => {
  _overlay.classList.add('exit');
  setTimeout(() => _overlay.classList.remove('exit'), 520);
});

/* ══════════════════════════════════════════
   3. CUSTOM CURSOR
   ══════════════════════════════════════════ */
(function () {
  if (matchMedia('(pointer:coarse)').matches) return;
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  const ring = Object.assign(document.createElement('div'), { className: 'cursor-ring' });
  document.body.append(dot, ring);
  let mx = -200, my = -200, rx = -200, ry = -200;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.cssText = `left:${mx}px;top:${my}px`;
  });
  (function tick() {
    rx += (mx - rx) * 0.13; ry += (my - ry) * 0.13;
    ring.style.cssText = `left:${rx}px;top:${ry}px`;
    requestAnimationFrame(tick);
  })();
  const hSel = 'a,button,.btn,.proj-card,.svc-card,.value-card,.tab-btn,.theme-toggle';
  document.querySelectorAll(hSel).forEach(el => {
    el.addEventListener('mouseenter', () => { ring.classList.add('hovered'); dot.classList.add('hovered'); });
    el.addEventListener('mouseleave', () => { ring.classList.remove('hovered'); dot.classList.remove('hovered'); });
  });
})();

/* ══════════════════════════════════════════
   4. NAVBAR
   ══════════════════════════════════════════ */
(function () {
  const nav = document.querySelector('.navbar');
  const burger = document.querySelector('.nav-hamburger');
  const drawer = document.querySelector('.nav-drawer');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = burger.classList.toggle('open');
      drawer.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.addEventListener('click', e => {
      if (!burger.contains(e.target) && !drawer.contains(e.target)) {
        burger.classList.remove('open'); drawer.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open'); drawer.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }

  // Desktop dropdowns
  document.querySelectorAll('.nav-links li').forEach(li => {
    let t;
    const enter = () => { clearTimeout(t); document.querySelectorAll('.nav-links li.open').forEach(o => { if (o !== li) o.classList.remove('open'); }); li.classList.add('open'); };
    const leave = () => { t = setTimeout(() => li.classList.remove('open'), 130); };
    li.addEventListener('mouseenter', enter);
    li.addEventListener('mouseleave', leave);
    const dd = li.querySelector('.nav-dropdown');
    if (dd) { dd.addEventListener('mouseenter', () => clearTimeout(t)); dd.addEventListener('mouseleave', leave); }
  });

  // Drawer accordions
  document.querySelectorAll('.nav-drawer-btn').forEach(btn => {
    btn.addEventListener('click', () => btn.nextElementSibling?.classList.toggle('open'));
  });

  // Active link
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-drawer-links a').forEach(a => {
    const h = a.getAttribute('href') || '';
    if (h === page || (page === '' && h === 'index.html')) a.classList.add('active');
  });
})();

/* ══════════════════════════════════════════
   5. SCROLL REVEAL
   ══════════════════════════════════════════ */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('revealed')); return; }
  
  // Immediately reveal anything in the hero section (no waiting)
  document.querySelectorAll('.hero [data-reveal], .page-hero [data-reveal]').forEach(e => {
    e.classList.add('revealed');
  });
  
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
  }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });
  
  // Only observe non-hero elements
  els.forEach(e => {
    const inHero = e.closest('.hero, .page-hero');
    if (!inHero) obs.observe(e);
  });
  
  // Safety net: anything in viewport after 50ms
  setTimeout(() => els.forEach(e => { if (e.getBoundingClientRect().top < innerHeight + 100) e.classList.add('revealed'); }), 50);
})();

/* ══════════════════════════════════════════
   6. STAGGER
   ══════════════════════════════════════════ */
(function () {
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    if (!('IntersectionObserver' in window)) { Array.from(parent.children).forEach(c => c.classList.add('revealed')); return; }
    Array.from(parent.children).forEach((c, i) => {
      c.setAttribute('data-reveal', '');
      c.setAttribute('data-delay', String(Math.min(i + 1, 6)));
    });
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
    Array.from(parent.children).forEach(c => obs.observe(c));
    setTimeout(() => Array.from(parent.children).forEach(c => { if (c.getBoundingClientRect().top < innerHeight) c.classList.add('revealed'); }), 120);
  });
})();

/* ══════════════════════════════════════════
   7. COUNTERS
   ══════════════════════════════════════════ */
(function () {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const ease = t => 1 - Math.pow(1 - t, 4);
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      obs.unobserve(e.target);
      const el = e.target, target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', dur = 1800, t0 = performance.now();
      (function tick(now) {
        const p = Math.min((now - t0) / dur, 1), v = ease(p) * target;
        el.textContent = (Number.isInteger(target) ? Math.round(v) : v.toFixed(1)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else { el.textContent = target + suffix; el.closest('.metric-cell')?.classList.add('counted'); }
      })(t0);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
})();

/* ══════════════════════════════════════════
   8. HERO BAR ANIMATION
   ══════════════════════════════════════════ */
(function () {
  const bars = document.querySelectorAll('.c-bar');
  if (!bars.length) return;
  const h = [28,52,38,68,48,82,58,90,72,85,62,100];
  bars.forEach((b, i) => { b.style.height = h[i % h.length] + '%'; });
  let ai = bars.length - 1;
  bars[ai].classList.add('active');
  setInterval(() => { bars[ai].classList.remove('active'); ai = (ai + 1) % bars.length; bars[ai].classList.add('active'); }, 850);
})();

/* ══════════════════════════════════════════
   9. PARALLAX ORBS
   ══════════════════════════════════════════ */
(function () {
  const orbs = document.querySelectorAll('.hero-orb, .page-hero-orb');
  if (!orbs.length) return;
  window.addEventListener('mousemove', e => {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
    orbs.forEach((o, i) => { const f = (i + 1) * 12; o.style.transform = `translate(${dx*f}px,${dy*f}px)`; });
  }, { passive: true });
})();

/* ══════════════════════════════════════════
   10. SERVICE TABS
   ══════════════════════════════════════════ */
(function () {
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  if (!tabs.length) return;
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      tabs.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.querySelector(`.tab-panel[data-panel="${t}"]`)?.classList.add('active');
    });
  });
})();

/* ══════════════════════════════════════════
   11. CONTACT FORM
   ══════════════════════════════════════════ */
(function () {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    const orig = btn.innerHTML; btn.innerHTML = 'Sending…'; btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '✓ Message sent — we\'ll be in touch';
      btn.style.background = 'linear-gradient(135deg,#059669,#10b981)';
      setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; btn.disabled = false; form.reset(); }, 3500);
    }, 1400);
  });
})();

/* ══════════════════════════════════════════
   12. MAGNETIC BUTTONS
   ══════════════════════════════════════════ */
(function () {
  if (matchMedia('(pointer:coarse)').matches) return;
  document.querySelectorAll('.btn-grad, .nav-cta').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width/2) * 0.18}px,${(e.clientY - r.top - r.height/2) * 0.18}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
})();
