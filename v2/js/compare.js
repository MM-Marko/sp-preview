// Compare programmes: pick up to three; state in the URL (?p=/programs/...,/programs/...).
(() => {
  const dataEl = document.getElementById('compare-data');
  const form = document.querySelector('[data-cmp-form]');
  if (!dataEl || !form) return;
  const { rows } = JSON.parse(dataEl.textContent);
  const box = form.querySelector('[data-cmp-options]');
  const out = document.querySelector('[data-cmp-out]');
  const count = form.querySelector('[data-cmp-count]');
  const MAX = 3;
  const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const types = [...new Set(rows.map((r) => r.type))];
  box.innerHTML = types.map((t) => `<div class="cmp-group"><p>${esc(t)}</p><div class="chips">${rows.filter((r) => r.type === t).map((r) =>
    `<label class="chip"><input type="checkbox" name="p" value="${r.url}"> ${esc(r.name)}${r.kind === 'closed' ? ' (closed)' : ''}</label>`).join('')}</div></div>`).join('');

  const badge = (r) => r.kind === 'open' ? '<span class="badge badge--open badge--sm">Open</span>' : `<span class="badge badge--${r.kind} badge--sm">${esc(r.label)}</span>`;
  const render = () => {
    const picked = [...form.querySelectorAll('input[name="p"]:checked')].map((i) => rows.find((r) => r.url === i.value));
    form.querySelectorAll('input[name="p"]').forEach((i) => { i.disabled = !i.checked && picked.length >= MAX; });
    count.textContent = `${picked.length} of ${MAX} selected`;
    const q = new URLSearchParams(); if (picked.length) q.set('p', picked.map((r) => r.url).join(','));
    history.replaceState(null, '', `${location.pathname}${picked.length ? `?${q}` : ''}`);
    if (!picked.length) { out.innerHTML = '<p class="cmp-empty">Choose programmes above to compare them.</p>'; return; }
    const line = (label, f) => `<tr><th scope="row">${label}</th>${picked.map((r) => `<td>${f(r)}</td>`).join('')}</tr>`;
    out.innerHTML = `<div class="cmp-table"><table><caption class="visually-hidden">Programme comparison</caption>
      <thead><tr><td></td>${picked.map((r) => `<th scope="col">${esc(r.name)}</th>`).join('')}</tr></thead><tbody>
      ${line('Type', (r) => esc(r.type))}
      ${line('Status', badge)}
      ${line('Starting from', (r) => r.price ? esc(r.price) : '<span class="muted">—</span>')}
      ${line('Passport access', (r) => r.access ? `${r.access.free} visa free · ${r.access.arrival} on arrival · ${r.access.eta} eTA` : '<span class="muted">Residence permit, not a passport</span>')}
      ${line('Details', (r) => `<a class="link" href="/sp-preview/v2${r.url}">Programme page</a>`)}
      </tbody></table></div>`;
  };
  const init = new URLSearchParams(location.search).get('p')?.split(',') || ['/programs/citizenship-by-investment/grenada', '/programs/citizenship-by-investment/st-kitts-nevis', '/programs/citizenship-by-investment/antigua-and-barbuda'];
  form.querySelectorAll('input[name="p"]').forEach((i) => { if (init.includes(i.value)) i.checked = true; });
  form.addEventListener('change', render);
  render();
})();
