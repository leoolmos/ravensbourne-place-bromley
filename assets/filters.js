/* Home filters on the map. One shared state for the map, the colour key and the list: every filter combines with the
   others, homes that do not match stay on the map as faint dots, and the state lives in the address (?beds=3,4&…) so a
   link opens with the same filters. app.js owns the drawing and passes itself in through init(). */
(() => {
'use strict';

const STR = {
  pt: {
    bar: 'Filtros do mapa', beds: 'Quartos', tenure: 'Modalidade', type: 'Tipo', price: 'Preço', more: 'Mais',
    clear: 'Limpar', fit: 'Enquadrar', list: 'Ver lista',
    res: (n, t) => `<b>${n}</b> de ${t}`, none: 'Nenhum imóvel com esses filtros', median: v => `mediana ${v}`, avg: v => `média ${v} m²`,
    phase: 'Fase', parcel: 'Quadra', area: 'Área a partir de', any: 'qualquer', wheel: 'Só para cadeirantes', wheel_h: '40 apartamentos com planta própria',
    price_wait: 'As estimativas ainda estão carregando.',
    ten: {
      'Private': ['Venda livre', 'Preço de mercado'],
      'Intermediate': ['Intermediário', 'Compra de uma parte (shared ownership) ou aluguel intermediário'],
      'Low-Cost Rent': ['Aluguel social', 'Aluguel reduzido, para quem está na lista do Council'],
    },
    wheel_short: 'Cadeirante', area_short: a => `≥ ${a} m²`, more_n: k => `Mais: ${k}`, q: x => `“${x}”`,
  },
  en: {
    bar: 'Map filters', beds: 'Bedrooms', tenure: 'Tenure', type: 'Type', price: 'Price', more: 'More',
    clear: 'Clear', fit: 'Fit', list: 'See list',
    res: (n, t) => `<b>${n}</b> of ${t}`, none: 'No homes match these filters', median: v => `median ${v}`, avg: v => `average ${v} m²`,
    phase: 'Phase', parcel: 'Parcel', area: 'Floor area from', any: 'any', wheel: 'Wheelchair homes only', wheel_h: '40 flats with their own layout',
    price_wait: 'The estimates are still loading.',
    ten: {
      'Private': ['Private sale', 'Market price'],
      'Intermediate': ['Intermediate', 'Buy a share (shared ownership) or pay an intermediate rent'],
      'Low-Cost Rent': ['Low-Cost Rent', 'Reduced rent, for people on the Council list'],
    },
    wheel_short: 'Wheelchair', area_short: a => `≥ ${a} m²`, more_n: k => `More: ${k}`, q: x => `“${x}”`,
  },
};
const SETS = ['beds', 'tenure', 'type', 'price', 'phase', 'parcel'];
const PARAM = { beds: 'beds', tenure: 'tenure', type: 'type', price: 'price', phase: 'phase', parcel: 'parcel' };
const slug = v => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const AREA = { min: 40, max: 200, step: 10 };

let A = null, wrap, bar, pop, res, openKey = null, anchor = null;
const F = { ...Object.fromEntries(SETS.map(k => [k, new Set()])), wheel: false, area: 0, q: '' };
const s = (k, ...a) => { const v = STR[A.lang()][k]; return typeof v === 'function' ? v(...a) : v; };

/* ---------------- state ---------------- */
const valueOf = {
  beds: h => String(h.beds), tenure: h => h.tenure, type: h => h.plot_type, price: h => A.priceCat(h), phase: h => h.phase, parcel: h => h.parcel,
};
// skip: leave one filter out, to count what each of its options would give
function matches(h, skip) {
  for (const k of SETS) {
    if (k === skip || !F[k].size || (k === 'price' && !A.priceReady())) continue;   // the estimates arrive after the map
    if (!F[k].has(valueOf[k](h))) return false;
  }
  if (skip !== 'wheel' && F.wheel && h.accessibility !== 'M4(3)') return false;
  if (skip !== 'area' && F.area && !(A.area(h) >= F.area)) return false;
  if (F.q) {
    const q = F.q.toUpperCase();
    if (!h.id.toUpperCase().includes(q) && !(h.housetype || '').toUpperCase().includes(q)) return false;
  }
  return true;
}
const active = () => SETS.some(k => F[k].size) || F.wheel || F.area > 0 || !!F.q;
const has = (k, v) => F[k].has(String(v));

function changed() {
  writeUrl();
  paint();
  A.onChange();
}
function toggle(k, v) {
  v = String(v);
  F[k].has(v) ? F[k].delete(v) : F[k].add(v);
  changed();
}
function only(k, v) {   // a parcel label on the map: this one, or back to all
  const same = F[k].size === 1 && F[k].has(v);
  F[k].clear();
  if (!same) F[k].add(v);
  changed();
  return !same;
}
function setQ(q) { F.q = q.trim(); changed(); }
function setWheel(on) { F.wheel = on; changed(); }
function clear() {
  SETS.forEach(k => F[k].clear());
  F.wheel = false; F.area = 0; F.q = '';
  changed();
}

/* ---------------- address ---------------- */
function readUrl(homes) {
  const p = new URLSearchParams(location.search);
  for (const k of SETS) {
    const raw = p.get(PARAM[k]); if (!raw) continue;
    const known = k === 'price' ? ['0', '1', '2', '3', '4'] : [...new Set(homes.map(valueOf[k]))];
    raw.split(',').forEach(x => { const v = known.find(y => slug(y) === slug(x)); if (v) F[k].add(v); });
  }
  F.wheel = p.get('wheelchair') === '1';
  const a = Number(p.get('area')); F.area = a >= AREA.min && a <= AREA.max ? a : 0;
  F.q = (p.get('q') || '').slice(0, 40);
}
function writeUrl() {
  const p = new URLSearchParams(location.search);
  const put = (k, v) => (v ? p.set(k, v) : p.delete(k));
  SETS.forEach(k => put(PARAM[k], [...F[k]].map(slug).sort().join(',')));
  put('wheelchair', F.wheel ? '1' : ''); put('area', F.area ? String(F.area) : ''); put('q', F.q);
  const qs = p.toString().replace(/%2C/g, ',');
  A.replaceUrl(location.pathname + (qs ? '?' + qs : '') + location.hash);
}

/* ---------------- bar ---------------- */
const CARET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function pillText(k) {
  if (k === 'more') {
    const bits = [...[...F.phase].sort().map(x => `${s('phase')} ${x}`), ...[...F.parcel].sort(), F.area ? s('area_short', F.area) : '', F.wheel ? s('wheel_short') : ''].filter(Boolean);
    return bits.length ? (bits.length === 1 ? bits[0] : s('more_n', bits.length)) : s('more');
  }
  const v = [...F[k]].sort();
  if (!v.length) return s(k);
  if (k === 'beds') return `${s('beds')}: ${v.join(', ')}`;
  const names = v.map(x => label(k, x));
  return names.length === 1 ? names[0] : `${s(k)}: ${names.length}`;
}
const label = (k, v) => (k === 'tenure' ? s('ten')[v]?.[0] ?? v : k === 'type' ? A.typeName(v) : k === 'price' ? A.priceCats().find(c => c.c === v)?.label ?? v : v);
// every active filter, for the list: { k, v, label }; drop() takes one away
const chips = () => [
  ...SETS.flatMap(k => [...F[k]].sort().map(v => ({ k, v, label: k === 'beds' ? A.bedsName(v) : k === 'phase' ? `${s('phase')} ${v}` : label(k, v) }))),
  ...(F.area ? [{ k: 'area', v: '', label: s('area_short', F.area) }] : []), ...(F.wheel ? [{ k: 'wheel', v: '', label: s('wheel_short') }] : []), ...(F.q ? [{ k: 'q', v: '', label: s('q', F.q) }] : []),
];
function drop(k, v) {
  if (k === 'area') F.area = 0; else if (k === 'wheel') F.wheel = false; else if (k === 'q') F.q = ''; else F[k].delete(v);
  changed();
}
const isOn = k => (k === 'more' ? F.phase.size || F.parcel.size || F.area || F.wheel : F[k].size) > 0;

function paint() {
  if (!bar) return;
  bar.setAttribute('aria-label', s('bar'));
  bar.innerHTML = ['beds', 'tenure', 'type', 'price', 'more'].map(k =>
    `<button type="button" class="fpill${isOn(k) ? ' on' : ''}" data-pop="${k}" aria-haspopup="dialog" aria-expanded="${openKey === k}"><span>${A.esc(pillText(k))}</span>${CARET}</button>`).join('') +
    (F.q ? `<button type="button" class="fpill on" data-q aria-label="${A.esc(s('clear'))} ${A.esc(F.q)}"><span>${A.esc(s('q', F.q))}</span><i aria-hidden="true">✕</i></button>` : '');
  paintResult();
  if (openKey) { anchor = bar.querySelector(`[data-pop="${openKey}"]`); fillPop(); }
}
function paintResult() {
  const on = active();
  res.classList.toggle('hidden', !on);
  if (!on) { res.innerHTML = ''; return; }
  const list = A.homes().filter(h => matches(h)), vals = list.map(A.value).filter(v => v > 0).sort((a, b) => a - b);
  const med = vals.length ? (vals[(vals.length - 1) >> 1] + vals[vals.length >> 1]) / 2 : 0;
  const areas = list.map(A.area).filter(Boolean), avg = areas.length ? Math.round(areas.reduce((a, b) => a + b, 0) / areas.length) : 0;
  res.innerHTML = list.length
    ? `<span class="fres-n" aria-live="polite">${s('res', A.nf(list.length), A.nf(A.homes().length))}</span>
       <span class="fres-x">${[med ? s('median', A.money(med)) : '', avg ? s('avg', avg) : ''].filter(Boolean).join(' · ')}</span>
       <button type="button" data-act="fit">${s('fit')}</button><button type="button" data-act="list">${s('list')}</button><button type="button" data-act="clear">${s('clear')}</button>`
    : `<span class="fres-n" aria-live="polite">${s('none')}</span><button type="button" data-act="clear">${s('clear')}</button>`;
}

/* ---------------- popover ---------------- */
function counts(k) {
  const n = {};
  A.homes().forEach(h => { if (matches(h, k)) { const v = valueOf[k](h); n[v] = (n[v] || 0) + 1; } });
  return n;
}
const row = (k, v, name, hint, col, n) => `<button type="button" class="fopt" data-k="${k}" data-v="${A.esc(v)}" aria-pressed="${has(k, v)}"${n || has(k, v) ? '' : ' disabled'}>
  ${col ? `<span class="swatch" style="background:${col}"></span>` : ''}<span class="fopt-t"><b>${A.esc(name)}</b>${hint ? `<small>${A.esc(hint)}</small>` : ''}</span><span class="fopt-n">${A.nf(n || 0)}</span></button>`;
function popHTML(k) {
  if (k === 'beds') {
    const n = counts('beds');
    return `<div class="fbeds">${['1', '2', '3', '4', '5'].map(v => `<button type="button" class="fbed" data-k="beds" data-v="${v}" aria-pressed="${has('beds', v)}" aria-label="${A.esc(A.bedsName(v))}, ${n[v] || 0}"${n[v] || has('beds', v) ? '' : ' disabled'}>
      <b>${v}</b><i style="background:${A.color('beds', v)}"></i><small>${n[v] || 0}</small></button>`).join('')}</div>`;
  }
  if (k === 'tenure') { const n = counts('tenure'); return Object.entries(s('ten')).map(([v, [name, hint]]) => row('tenure', v, name, hint, A.color('tenure', v), n[v])).join(''); }
  if (k === 'type') { const n = counts('type'); return A.types().map(v => row('type', v, A.typeName(v), '', A.color('type', v), n[v])).join(''); }
  if (k === 'price') {
    const cats = A.priceCats(); if (!cats.length) return `<p class="small muted" style="margin:6px 8px">${s('price_wait')}</p>`;
    const n = counts('price'); return cats.map(c => row('price', c.c, c.label, '', c.col, n[c.c])).join('');
  }
  const ph = counts('phase'), pa = counts('parcel'), parcels = [...new Set(A.homes().map(h => h.parcel))].sort();
  const chip = (key, v, name, n) => `<button type="button" class="chip" data-k="${key}" data-v="${A.esc(v)}" aria-pressed="${has(key, v)}"${n || has(key, v) ? '' : ' disabled'}>${A.esc(name)} <small>${n || 0}</small></button>`;
  return `<div class="fgrp"><h5>${s('phase')}</h5><div class="chips">${['1A', '1B'].map(v => chip('phase', v, v, ph[v])).join('')}</div></div>
    <div class="fgrp"><h5>${s('parcel')}</h5><div class="chips">${parcels.map(v => chip('parcel', v, v.replace('R-', ''), pa[v])).join('')}</div></div>
    <div class="fgrp"><h5><label for="f-area">${s('area')}</label> <output id="f-area-o">${F.area ? F.area + ' m²' : s('any')}</output></h5>
      <input type="range" class="range" id="f-area" min="${AREA.min}" max="${AREA.max}" step="${AREA.step}" value="${F.area || AREA.min}"></div>
    <label class="toggle-row fgrp"><span>${s('wheel')}<br><small class="muted">${s('wheel_h')}</small></span><span class="switch"><input type="checkbox" id="f-wheel"${F.wheel ? ' checked' : ''}><span></span></span></label>`;
}
function fillPop() {
  const act = document.activeElement, keep = pop.contains(act) ? act.id ? '#' + act.id : act.dataset.k ? `[data-k="${act.dataset.k}"][data-v="${CSS.escape(act.dataset.v)}"]` : null : null;
  pop.innerHTML = popHTML(openKey);
  pop.setAttribute('aria-label', s(openKey));
  if (keep) pop.querySelector(keep)?.focus({ preventScroll: true });
  place();
}
function place() {
  if (!openKey || !anchor) return;
  const w = wrap.getBoundingClientRect(), a = anchor.getBoundingClientRect(), max = A.map.getSize().x - 16;
  const x = Math.min(a.left - w.left, max - pop.offsetWidth - (w.left - A.map.getContainer().getBoundingClientRect().left));
  pop.style.left = Math.max(0, x) + 'px';
}
function openPop(k) {
  openKey = k;
  pop.classList.remove('hidden');
  paint();
  pop.querySelector('button:not([disabled]), input')?.focus({ preventScroll: true });
}
function closePop(focus) {
  if (!openKey) return;
  const k = openKey;
  openKey = null; pop.classList.add('hidden'); pop.innerHTML = '';
  paint();
  if (focus) bar.querySelector(`[data-pop="${k}"]`)?.focus({ preventScroll: true });
}

function init(api) {
  A = api;
  wrap = L.DomUtil.create('div', 'fwrap', A.map.getContainer());
  wrap.innerHTML = '<div class="fbar" role="toolbar"></div><div class="fres hidden"></div><div class="fpop hidden" role="dialog"></div>';
  [bar, res, pop] = ['.fbar', '.fres', '.fpop'].map(q => wrap.querySelector(q));
  L.DomEvent.disableClickPropagation(wrap); L.DomEvent.disableScrollPropagation(wrap);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('q' in b.dataset) return setQ('');
    openKey === b.dataset.pop ? closePop() : openPop(b.dataset.pop);
  });
  bar.addEventListener('scroll', place, { passive: true });
  pop.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) toggle(b.dataset.k, b.dataset.v); });
  pop.addEventListener('input', e => {
    if (e.target.id !== 'f-area') return;
    F.area = +e.target.value > AREA.min ? +e.target.value : 0;
    pop.querySelector('#f-area-o').textContent = F.area ? F.area + ' m²' : s('any');
  });
  pop.addEventListener('change', e => {
    if (e.target.id === 'f-wheel') F.wheel = e.target.checked;
    if (e.target.id === 'f-wheel' || e.target.id === 'f-area') changed();
  });
  res.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'clear') { closePop(); clear(); } else if (a === 'fit') A.fit(); else if (a === 'list') { closePop(); A.showList(); }
  });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && openKey) { e.stopPropagation(); closePop(true); } });
  document.addEventListener('pointerdown', e => { if (openKey && !wrap.contains(e.target)) closePop(); });
  A.map.on('resize', place);
  paint();
}

// bind() and readUrl() come before the map exists, so that the first drawing is already filtered; init() adds the bar
window.Filters = { bind: api => { A = api; }, readUrl, init, matches: h => matches(h), active, counts, chips, drop, has, toggle, only, setQ, setWheel, clear, paint, state: F };
})();
