// Status board filters: by status chip and programme type. Works on top of a complete, server-rendered table.
(() => {
  const root = document.querySelector('[data-board-filters]');
  if (!root) return;
  const rows = [...document.querySelectorAll('.board tbody tr')];
  const empty = document.querySelector('.board-empty');
  const apply = () => {
    const st = root.querySelector('input[name="st"]:checked').value;
    const type = root.querySelector('select[name="type"]').value;
    let shown = 0;
    for (const r of rows) {
      const ok = (st === 'all' || r.dataset.kind === st) && (type === 'all' || r.dataset.type === type);
      r.hidden = !ok; if (ok) shown++;
    }
    empty.hidden = shown > 0;
    const params = new URLSearchParams(location.search);
    st === 'all' ? params.delete('status') : params.set('status', st);
    type === 'all' ? params.delete('type') : params.set('type', type);
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`);
  };
  // Restore filters from the URL, so a filtered view can be shared.
  const p = new URLSearchParams(location.search);
  const st = root.querySelector(`input[name="st"][value="${p.get('status')}"]`); if (st) st.checked = true;
  const sel = root.querySelector('select[name="type"]'); if (p.get('type') && [...sel.options].some((o) => o.value === p.get('type'))) sel.value = p.get('type');
  root.addEventListener('change', apply);
  apply();
})();
