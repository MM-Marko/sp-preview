// Progressive enhancement only: the page works without this file.
document.documentElement.classList.add('js');

// Scroll reveal (skipped entirely for reduced motion; CSS also guards it).
(() => {
  const items = document.querySelectorAll('.reveal');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!items.length) return;
  if (reduce || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-visible')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(el => io.observe(el));
})();

// Desktop panels (Programs, Resources): click or keyboard to open; Escape, outside click or Tab-away to close.
(() => {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const buttons = [...header.querySelectorAll('[data-panel-btn]')];
  const panelOf = (btn) => document.getElementById(btn.getAttribute('aria-controls'));
  const closeAll = (except) => {
    for (const b of buttons) if (b !== except) { b.setAttribute('aria-expanded', 'false'); panelOf(b).hidden = true; }
    header.classList.toggle('is-open', !!except);
  };
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(open ? null : btn);
      if (!open) { btn.setAttribute('aria-expanded', 'true'); panelOf(btn).hidden = false; }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = buttons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (open) { closeAll(null); open.focus(); }
  });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) closeAll(null); });
  header.addEventListener('focusout', (e) => { if (e.relatedTarget && !header.contains(e.relatedTarget)) closeAll(null); });
})();

// Mobile menu: native <dialog> gives focus trapping and Escape for free.
(() => {
  const dialog = document.getElementById('mobile-menu');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const openers = document.querySelectorAll('[data-menu-open]');
  const close = () => dialog.close();
  openers.forEach((b) => b.addEventListener('click', () => { dialog.showModal(); document.documentElement.classList.add('menu-open'); }));
  dialog.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', close));
  dialog.addEventListener('close', () => { document.documentElement.classList.remove('menu-open'); openers[0]?.focus(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
})();

// Sticky sub-navigation (programme pages): highlight the section in view.
(() => {
  const links = [...document.querySelectorAll('.subnav__list a[href^="#"], .a-toc__box a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      links.forEach((a) => a.classList.remove('is-active'));
      const a = byId.get(e.target.id); a?.classList.add('is-active');
      // Keep the active link visible inside the horizontal list only; never scroll the page itself.
      const list = a?.parentElement?.parentElement;
      if (a && list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
})();

// Article contents list: folded on small screens so the article starts sooner.
if (window.matchMedia('(max-width: 63.99rem)').matches) document.querySelectorAll('.a-toc__box').forEach((d) => d.removeAttribute('open'));

