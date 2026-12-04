// Passport Index: shared logic and HTML, used by the build (server render) and the browser.
// Data shape: see site/scripts/update-passport-index.mjs.

export const STATUS = {
  F: { key: 'free', label: 'Visa free', short: 'Visa free' },
  A: { key: 'arrival', label: 'Visa on arrival', short: 'On arrival' },
  T: { key: 'eta', label: 'eTA (electronic travel authorisation)', short: 'eTA' },
  E: { key: 'evisa', label: 'e-Visa', short: 'e-Visa' },
  V: { key: 'required', label: 'Visa required', short: 'Visa required' },
  N: { key: 'none', label: 'No admission', short: 'No admission' },
};
const ORDER = ['F', 'A', 'T', 'E', 'V', 'N'];

// Passports S&P offers a route to (citizenship programmes only: residency does not grant a passport).
export const PROGRAMMES = {
  AG: { url: '/sp-preview/v2/programs/citizenship-by-investment/antigua-and-barbuda' },
  DM: { url: '/sp-preview/v2/programs/citizenship-by-investment/commonwealth-of-dominica' },
  EG: { url: '/sp-preview/v2/programs/citizenship-by-investment/egypt' },
  GD: { url: '/sp-preview/v2/programs/citizenship-by-investment/grenada' },
  KN: { url: '/sp-preview/v2/programs/citizenship-by-investment/st-kitts-nevis', note: 'Closing soon' },
  LC: { url: '/sp-preview/v2/programs/citizenship-by-investment/saint-lucia' },
  MT: { url: '/sp-preview/v2/programs/citizenship-by-investment/malta', note: 'Closed', closed: true },
  NR: { url: '/sp-preview/v2/programs/citizenship-by-investment/nauru' },
  SL: { url: '/sp-preview/v2/programs/citizenship-by-investment/sierra-leone' },
  ST: { url: '/sp-preview/v2/programs/citizenship-by-investment/sao-tome-principe' },
  TR: { url: '/sp-preview/v2/programs/citizenship-by-investment/turkey' },
  VU: { url: '/sp-preview/v2/programs/citizenship-by-investment/vanuatu' },
  AR: { url: '/sp-preview/v2/programs/upcoming-programs/argentina', note: 'Upcoming' },
  BW: { url: '/sp-preview/v2/programs/upcoming-programs/botswana', note: 'Upcoming' },
  SC: { url: '/sp-preview/v2/programs/upcoming-programs/seychelles', note: 'Upcoming' },
  VC: { url: '/sp-preview/v2/programs/upcoming-programs/saint-vincent-grenadines', note: 'Upcoming' },
};

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let names;
export function countryName(code, locale = 'en') {
  names ||= new Intl.DisplayNames([locale], { type: 'region' });
  let n = names.of(code) || code;
  if (locale === 'en') n = n.replace(/\bSt\.\s/g, 'Saint ').replace(/ & /g, ' and ').replace(/^Turkey$/, 'Türkiye');
  return n;
}
export const sortedCodes = (data, locale) => [...data.codes].sort((a, b) => countryName(a, locale).localeCompare(countryName(b, locale), locale));
const idx = (data) => (data._idx ||= Object.fromEntries(data.codes.map((c, i) => [c, i])));

export function counts(data, a) {
  const c = Object.fromEntries(ORDER.map((k) => [k, 0]));
  for (const ch of data.m[a]) if (c[ch] !== undefined) c[ch]++;
  return c;
}
export function rows(data, a, locale) {
  const i = idx(data);
  return sortedCodes(data, locale).filter((b) => b !== a).map((b) => ({ code: b, name: countryName(b, locale), s: data.m[a][i[b]], days: data.d[a][i[b]] }));
}
export function findCode(data, q, locale) {
  if (!q) return null;
  const t = q.trim().toLowerCase();
  if (data.m[t.toUpperCase()]) return t.toUpperCase();
  return data.codes.find((c) => countryName(c, locale).toLowerCase() === t) || data.codes.find((c) => countryName(c, locale).toLowerCase().startsWith(t)) || null;
}

const pill = (s) => s ? `<span class="req req--${STATUS[s]?.key || 'x'}">${esc(STATUS[s]?.short || '—')}</span>` : '';
const stay = (days, s) => (s === 'F' || s === 'A') && days ? `${days} days` : '';

function programmeNote(code, locale) {
  const p = PROGRAMMES[code];
  if (!p) return '';
  return `<p class="pi-prog">${p.closed
    ? `S&amp;P programme: ${esc(countryName(code, locale))} citizenship by investment <span class="badge badge--closed badge--sm">Closed</span>`
    : `S&amp;P programme: <a class="link" href="${p.url}">${esc(countryName(code, locale))} ${p.note === 'Upcoming' ? 'citizenship by investment (upcoming)' : 'citizenship by investment'}</a>${p.note && p.note !== 'Upcoming' ? ` <span class="badge badge--changing badge--sm">${esc(p.note)}</span>` : ''}`}</p>`;
}

function countCards(c) {
  return `<ul class="pi-counts" role="list">${ORDER.filter((k) => k !== 'N' || c.N).map((k) => `<li class="pi-count pi-count--${STATUS[k].key}"><span class="pi-count__n">${c[k]}</span><span class="pi-count__l">${esc(STATUS[k].label)}</span></li>`).join('')}</ul>`;
}

export function renderSingle(data, a, locale = 'en') {
  const name = countryName(a, locale);
  const c = counts(data, a);
  const list = rows(data, a, locale);
  return `
  <div class="pi-result" data-view="single">
    <h2 class="h3 pi-result__title">${esc(name)} passport</h2>
    <p class="muted small">Entry requirements for ${list.length} destinations. Counts are shown for comparison only, not as a ranking.</p>
    ${countCards(c)}
    ${programmeNote(a, locale)}
    <div class="pi-tools">
      <fieldset class="chips"><legend class="visually-hidden">Show</legend>
        <label class="chip"><input type="radio" name="req" value="all" checked> All <span>${list.length}</span></label>
        ${ORDER.filter((k) => c[k]).map((k) => `<label class="chip"><input type="radio" name="req" value="${k}"> ${esc(STATUS[k].short)} <span>${c[k]}</span></label>`).join('')}
      </fieldset>
      <label class="pi-filter"><span class="visually-hidden">Filter destinations</span><input class="input" type="search" name="dest" placeholder="Filter destinations"></label>
    </div>
    <div class="table-wrap pi-table"><table>
      <caption class="visually-hidden">Entry requirements for holders of a ${esc(name)} passport</caption>
      <thead><tr><th scope="col">Destination</th><th scope="col">Requirement</th><th scope="col">Stay</th></tr></thead>
      <tbody>${list.map((r) => `<tr data-s="${r.s}" data-n="${esc(r.name.toLowerCase())}"><th scope="row">${esc(r.name)}</th><td>${pill(r.s)}</td><td>${stay(r.days, r.s)}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>`;
}

export function renderCompare(data, a, b, locale = 'en') {
  const na = countryName(a, locale); const nb = countryName(b, locale);
  const ca = counts(data, a); const cb = counts(data, b);
  const i = idx(data);
  const all = sortedCodes(data, locale).filter((x) => x !== a && x !== b).map((x) => ({ name: countryName(x, locale), sa: data.m[a][i[x]], sb: data.m[b][i[x]], da: data.d[a][i[x]], db: data.d[b][i[x]] }));
  const diff = all.filter((r) => r.sa !== r.sb);
  return `
  <div class="pi-result" data-view="compare">
    <h2 class="h3 pi-result__title">${esc(na)} and ${esc(nb)} passports compared</h2>
    <p class="muted small">Counts are shown for comparison only, not as a ranking. The two passports differ for ${diff.length} of ${all.length} destinations.</p>
    <div class="table-wrap pi-table pi-table--counts"><table>
      <caption class="visually-hidden">Number of destinations by entry requirement</caption>
      <thead><tr><th scope="col">Requirement</th><th scope="col">${esc(na)}</th><th scope="col">${esc(nb)}</th></tr></thead>
      <tbody>${ORDER.filter((k) => ca[k] || cb[k]).map((k) => `<tr><th scope="row">${pill(k)}</th><td>${ca[k]}</td><td>${cb[k]}</td></tr>`).join('')}</tbody>
    </table></div>
    <div class="pi-progs">${programmeNote(a, locale)}${programmeNote(b, locale)}</div>
    <div class="pi-tools">
      <label class="switch"><input type="checkbox" name="onlydiff" checked> Only destinations where they differ (${diff.length})</label>
      <label class="pi-filter"><span class="visually-hidden">Filter destinations</span><input class="input" type="search" name="dest" placeholder="Filter destinations"></label>
    </div>
    <div class="table-wrap pi-table"><table>
      <caption class="visually-hidden">Entry requirements compared</caption>
      <thead><tr><th scope="col">Destination</th><th scope="col">${esc(na)}</th><th scope="col">${esc(nb)}</th></tr></thead>
      <tbody>${all.map((r) => `<tr data-diff="${r.sa !== r.sb ? 1 : 0}" data-n="${esc(r.name.toLowerCase())}"${r.sa === r.sb ? ' hidden' : ''}><th scope="row">${esc(r.name)}</th><td>${pill(r.sa)}<span class="pi-days">${stay(r.da, r.sa)}</span></td><td>${pill(r.sb)}<span class="pi-days">${stay(r.db, r.sb)}</span></td></tr>`).join('')}</tbody>
    </table></div>
  </div>`;
}

export function passportOptions(data, selected, locale = 'en', withNone = false) {
  return (withNone ? `<option value="">None (single passport)</option>` : '') +
    sortedCodes(data, locale).map((c) => `<option value="${c}"${c === selected ? ' selected' : ''}>${esc(countryName(c, locale))}</option>`).join('');
}
