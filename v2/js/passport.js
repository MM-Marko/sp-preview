// Passport Index page: live search, compare, filters, and shareable URLs (?a=AE&b=GD, or ?q=Grenada from the hub teaser).
import { renderSingle, renderCompare, findCode } from './passport-core.js';

const form = document.querySelector('[data-pi-form]');
const out = document.querySelector('[data-pi-out]');
if (form && out) {
  const data = await fetch('/sp-preview/v2/data/passport-index.json').then((r) => r.json());
  const selA = form.elements.a; const selB = form.elements.b;

  const wire = () => {
    const root = out.querySelector('.pi-result');
    const rows = [...root.querySelectorAll('.pi-table:not(.pi-table--counts) tbody tr')];
    const text = root.querySelector('input[name="dest"]');
    const apply = () => {
      const q = (text?.value || '').trim().toLowerCase();
      const req = root.querySelector('input[name="req"]:checked')?.value || 'all';
      const only = root.querySelector('input[name="onlydiff"]')?.checked;
      for (const r of rows) {
        const okText = !q || r.dataset.n.includes(q);
        const okReq = req === 'all' || r.dataset.s === req;
        const okDiff = !only || r.dataset.diff === '1';
        r.hidden = !(okText && okReq && okDiff);
      }
    };
    root.addEventListener('input', apply);
    root.addEventListener('change', apply);
    apply();
  };

  const show = (push = true) => {
    const a = selA.value; const b = selB.value && selB.value !== a ? selB.value : '';
    out.innerHTML = b ? renderCompare(data, a, b) : renderSingle(data, a);
    wire();
    if (push) {
      const p = new URLSearchParams({ a }); if (b) p.set('b', b);
      history.replaceState(null, '', `${location.pathname}?${p}`);
    }
  };

  // Initial state from the URL.
  const p = new URLSearchParams(location.search);
  const a = findCode(data, p.get('a')) || findCode(data, p.get('q'));
  const b = findCode(data, p.get('b'));
  if (a) selA.value = a;
  if (b) selB.value = b;
  if (a || b) show(false); else wire();

  form.addEventListener('change', () => show());
  form.addEventListener('submit', (e) => { e.preventDefault(); show(); });
}
