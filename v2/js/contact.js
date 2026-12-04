// Contact page: click-to-load Google map (no third-party request until asked) and "Apply now" → Careers tab.
document.querySelectorAll('[data-map]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = btn.dataset.map;
    f.title = 'Map: Savory & Partners, I-Rise Tower, Barsha Heights, Dubai';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    btn.replaceWith(f);
  });
});

document.querySelectorAll('[data-open-tab]').forEach((b) => b.addEventListener('click', () => {
  const tab = document.getElementById(b.dataset.openTab);
  tab?.click();
  document.getElementById('enquiry')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  tab?.focus({ preventScroll: true });
}));
