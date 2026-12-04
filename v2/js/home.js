// Home page: programme tabs (WAI-ARIA tabs pattern) and click-to-play testimonials.

// Tabs: arrow keys move between tabs; without JS all panels show.
document.querySelectorAll('[data-tabs]').forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = true) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const rtl = document.dir === 'rtl';
      const next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, Home: -i, End: tabs.length - 1 - i }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(tabs[(i + next + tabs.length) % tabs.length]);
    });
  });
});

// Testimonials: swap the thumbnail for a privacy-enhanced YouTube player only when asked.
document.querySelectorAll('[data-yt]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const wrap = document.createElement('div');
    wrap.className = 'video__frame';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
    iframe.title = btn.getAttribute('aria-label').replace(/^Play video: /, '');
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    wrap.append(iframe);
    btn.replaceWith(wrap);
    iframe.focus();
  });
});
