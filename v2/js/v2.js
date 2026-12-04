// Version 2 enhancements. Pages work without this file.
// Sliders: previous/next buttons and a progress bar. Never autoplay.
document.querySelectorAll('[data-slider]').forEach((root) => {
  const track = root.querySelector('.v2s__track');
  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');
  const bar = root.querySelector('[data-slider-bar]');
  if (!track) return;
  const step = () => (track.firstElementChild?.getBoundingClientRect().width || track.clientWidth) + parseFloat(getComputedStyle(track).columnGap || 0);
  const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const x = Math.abs(track.scrollLeft);
    if (prev) prev.disabled = x <= 2;
    if (next) next.disabled = x >= max - 2;
    if (bar) {
      const vis = Math.min(1, track.clientWidth / track.scrollWidth);
      bar.style.inlineSize = `${vis * 100}%`;
      bar.style.transform = `translateX(${max > 0 ? (x / max) * ((1 - vis) / vis) * 100 : 0}%)`;
    }
  };
  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: smooth }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: smooth }));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
});

// Programme article contents: highlight the section in view.
(() => {
  const links = [...document.querySelectorAll('.v2-toc a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { links.forEach((a) => a.classList.remove('is-active')); byId.get(e.target.id)?.classList.add('is-active'); }
  }, { rootMargin: '-30% 0px -60% 0px' });
  byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
})();
