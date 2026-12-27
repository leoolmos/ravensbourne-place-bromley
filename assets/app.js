/* Ravensbourne Place — interactive map (Leaflet). Data: data/*.json, tiles: tiles/{z}/{x}/{y}.webp */
(() => {
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* ---------------- strings ---------------- */
const STR = {
  pt: {
    loading: 'Carregando mapa…', subtitle: 'Bromley · Berkeley Homes · pedido',
    tab_explore: 'Explorar', tab_phases: 'Fases', tab_updates: 'Atualizações', tab_list: 'Lista', tab_prices: 'Preços',
    search_ph: 'Buscar imóvel, ex. R-S12_034 ou Block E', filter_ph: 'Número ou tipologia',
    color_by: 'Colorir por', m_beds: 'Quartos', m_tenure: 'Modalidade', m_type: 'Tipo', m_price: 'Preço',
    ly_sold: 'Vendidas recentemente (Land Registry)', ly_listings: 'À venda agora (OnTheMarket)', th_value: 'Estim.',
    legend_hint: 'Clique numa categoria para ver só ela; clique em outra para somar. De perto, o número em cada casa é a quantidade de quartos.',
    layers: 'Camadas', ly_drawings: 'Desenhos das ruas e casas', ly_drawings_h: 'Aparecem quando você aproxima', ly_opacity: 'Opacidade dos desenhos', ly_phases: 'Fases 1–4', ly_parcels: 'Quadras da Fase 1', ly_homes: 'Casas e prédios', ly_council: 'Novidades do Council',
    sheets: 'Desenhos originais em PDF', sheets_hint: 'Abrem em tela cheia, com zoom. No mapa, eles já aparecem encaixados no lugar quando você aproxima.',
    fit: 'Ajustar', open_file: 'Abrir arquivo', lb_hint: 'Role/pinça para zoom · arraste para mover · ← → troca · Esc fecha',
    th_beds: 'Qts', th_type: 'Tipo', th_area: 'm²',
    homes: 'imóveis', houses: 'casas', apartments: 'apartamentos', affordable: 'acessíveis (affordable)',
    beds_n: n => `${n} quarto${n > 1 ? 's' : ''}`, bed_short: n => `${n}q`,
    block: 'Prédio', blocks: 'prédios',
    map: 'Mapa', satellite: 'Satélite',
    hint: 'Clique numa casa para ver a ficha ou num marcador para ver o que mudou ali',
    elevation: 'Fachadas', floorplans: 'Plantas', floorplans_lvl: 'Plantas por andar', enlarge: '🔍 ampliar',
    k_occ: 'Quartos / pessoas', k_type: 'Tipo de casa', k_ht: 'Tipologia (housetype)', k_design: 'Opção de fachada',
    k_tenure: 'Modalidade', k_gia: 'Área interna (GIA)', k_nia: 'Área útil (NIA)', k_parking: 'Vagas', k_access: 'Acessibilidade',
    k_handed: 'Espelhada', k_parcel: 'Quadra', k_phase: 'Fase', k_sheet: 'Prancha', k_level: 'Andar', k_block: 'Prédio',
    k_units: 'Apartamentos', k_storeys: 'Andares', k_area: 'Área (aprox.)', k_homes: 'Imóveis', k_mix: 'Mix', k_nia_total: 'Área útil total',
    yes: 'Sim', no: 'Não', ground: 'Térreo', level_n: n => n === 0 ? 'Térreo' : `${n}º andar`,
    same_type: (n, ht) => `${n} imóveis com a tipologia ${ht}`,
    see_sheet: 'Desenho original', copy_link: 'Copiar link', copied: 'Link copiado', tab_link: 'Copiar link desta aba',
    m43_plan: 'Layout para cadeirante', k_layout: 'Layout M4(3)', show_same: 'Mostrar no mapa e na lista',
    approx: 'Posição aproximada: este plot está no Plot Schedule mas não tem etiqueta nas plantas; foi colocado entre os vizinhos de numeração.',
    back_block: '← voltar ao prédio',
    occ: (b, p) => `${b} quarto${b > 1 ? 's' : ''} · ${p} pessoa${p > 1 ? 's' : ''}`,
    acc: { 'M4(2)': 'M4(2) — acessível e adaptável', 'M4(3)': 'M4(3) — para cadeirante' },
    tenure: { 'Low-Cost Rent': 'Aluguel social', 'Intermediate': 'Intermediário', 'Private': 'Venda livre' },
    tenure_long: { 'Low-Cost Rent': 'Aluguel social (Low-Cost Rent) — affordable', 'Intermediate': 'Intermediário (shared ownership / London Living Rent) — affordable', 'Private': 'Venda livre (mercado)' },
    type: { 'Detached': 'Isolada', 'Semi-Detached': 'Geminada', 'End Terrace': 'Fileira (ponta)', 'Mid Terrace': 'Fileira (meio)', 'Apartment': 'Apartamento' },
    phase: 'Fase', phase_n: n => `Fase ${n}`, outline: 'outline', detailed: 'detalhada',
    phases_intro: (h, a, b) => `O plano prevê até <b>${h.toLocaleString('pt-BR')} casas</b> em 4 fases, com obras de ${a} a ${b}. Só a Fase 1 tem projeto detalhado (casa a casa); as Fases 2–4 são <i>outline</i> e terão desenho próprio em pedidos futuros.`,
    programme: 'O que estará em obra em cada ano', enabling: 'Preparação', y_now: 'Hoje', y_play: 'Passar os anos', y_pause: 'Pausar', y_hint: 'Escolha um ano para ver no mapa.', y_today: 'Hoje nada foi construído. O pedido ainda está em análise.',
    y_st: { build: 'em obra', done: 'pronta', wait: 'depois' }, area_ha: a => `${a.toLocaleString('pt-BR')} ha`,
    homes_n: n => `${n} imóveis`, homes_tbd: 'nº de casas a definir', zoom_phase: 'Ver no mapa', under_constr: 'em obra (ano de avaliação)',
    phase1_breakdown: 'Fase 1 por quadra', parcel: 'Quadra', tenure_split: 'Modalidades da Fase 1', ten_tip: 'Mostrar só estes no mapa', sources: 'Arquivos originais desta aba',
    status_valid: 'Em análise',
    status_chip: { valid: 'Em análise · sem data de comitê', agenda: d => `Na pauta do comitê · ${d}`, committee: d => `Comitê em ${d}`, decided: d => `Decidido: ${d}` },
    list_count: (n, t) => (n === t ? `${t} imóveis` : `${n} de ${t} imóveis`), of_n: t => `de ${t} imóveis`, in_filters: n => `${n} nos filtros`, in_view: 'Só o que aparece no mapa agora', list_none: 'Nenhum imóvel. Limpe um filtro ou afaste o mapa.', list_clear: 'Limpar filtros',
    parcel_tip: p => `Ver só a quadra ${p}`,
    about: (d) => `Dados: Phase 1 Plot Schedule Rev P2 e Apartments Schedule (out/2026). Posições georreferenciadas a partir das plantas oficiais (precisão ≈1–2 m). Registro do Council verificado em ${d}.`,
    sheet_gfp: n => `Ground Floor Plan ${n} de 12`, sheet_1a: 'Site Plan 1A', sheet_1b: 'Site Plan 1B', sheet_mp: 'Parcel Plan', sheet_ph: 'Phasing',
  },
  en: {
    loading: 'Loading map…', subtitle: 'Bromley · Berkeley Homes · application',
    tab_explore: 'Explore', tab_phases: 'Phases', tab_updates: 'Updates', tab_list: 'List', tab_prices: 'Prices',
    search_ph: 'Search a home, e.g. R-S12_034 or Block E', filter_ph: 'Plot number or house type',
    color_by: 'Colour by', m_beds: 'Bedrooms', m_tenure: 'Tenure', m_type: 'Type', m_price: 'Price',
    ly_sold: 'Recently sold (Land Registry)', ly_listings: 'For sale now (OnTheMarket)', th_value: 'Est.',
    legend_hint: 'Click a category to see only that one; click another to add it. Up close, the number on each house is its bedroom count.',
    layers: 'Layers', ly_drawings: 'Street and house drawings', ly_drawings_h: 'They show up as you zoom in', ly_opacity: 'Drawing opacity', ly_phases: 'Phases 1–4', ly_parcels: 'Phase 1 parcels', ly_homes: 'Houses and blocks', ly_council: 'Council news',
    sheets: 'Original PDF drawings', sheets_hint: 'They open full-screen, with zoom. On the map they already appear in place as you zoom in.',
    fit: 'Fit', open_file: 'Open file', lb_hint: 'Scroll/pinch to zoom · drag to pan · ← → switch · Esc closes',
    th_beds: 'Beds', th_type: 'Type', th_area: 'm²',
    homes: 'homes', houses: 'houses', apartments: 'apartments', affordable: 'affordable',
    beds_n: n => `${n} bed`, bed_short: n => `${n}b`,
    block: 'Block', blocks: 'blocks',
    map: 'Map', satellite: 'Satellite',
    hint: 'Click a house for its details or a marker for what changed there',
    elevation: 'Elevations', floorplans: 'Floor plans', floorplans_lvl: 'Floor plans by level', enlarge: '🔍 enlarge',
    k_occ: 'Bedrooms / persons', k_type: 'House type', k_ht: 'Housetype code', k_design: 'Design option',
    k_tenure: 'Tenure', k_gia: 'Internal area (GIA)', k_nia: 'Net internal area (NIA)', k_parking: 'Parking spaces', k_access: 'Accessibility',
    k_handed: 'Handed', k_parcel: 'Parcel', k_phase: 'Phase', k_sheet: 'Drawing', k_level: 'Floor', k_block: 'Block',
    k_units: 'Apartments', k_storeys: 'Storeys', k_area: 'Area (approx.)', k_homes: 'Homes', k_mix: 'Mix', k_nia_total: 'Total NIA',
    yes: 'Yes', no: 'No', ground: 'Ground', level_n: n => n === 0 ? 'Ground floor' : `Level ${n}`,
    same_type: (n, ht) => `${n} homes share housetype ${ht}`,
    see_sheet: 'Original drawing', copy_link: 'Copy link', copied: 'Link copied', tab_link: 'Copy link to this tab',
    m43_plan: 'Wheelchair layout', k_layout: 'M4(3) layout', show_same: 'Show on the map and in the list',
    approx: 'Approximate position: this plot is in the Plot Schedule but is not labelled on the drawings; it was placed between its numbered neighbours.',
    back_block: '← back to block',
    occ: (b, p) => `${b} bed · ${p} person`,
    acc: { 'M4(2)': 'M4(2) — accessible & adaptable', 'M4(3)': 'M4(3) — wheelchair user' },
    tenure: { 'Low-Cost Rent': 'Low-Cost Rent', 'Intermediate': 'Intermediate', 'Private': 'Private sale' },
    tenure_long: { 'Low-Cost Rent': 'Low-Cost Rent — affordable', 'Intermediate': 'Intermediate (shared ownership / London Living Rent) — affordable', 'Private': 'Private (market sale)' },
    type: { 'Detached': 'Detached', 'Semi-Detached': 'Semi-detached', 'End Terrace': 'End terrace', 'Mid Terrace': 'Mid terrace', 'Apartment': 'Apartment' },
    phase: 'Phase', phase_n: n => `Phase ${n}`, outline: 'outline', detailed: 'detailed',
    phases_intro: (h, a, b) => `The plan allows up to <b>${h.toLocaleString('en-GB')} homes</b> in 4 phases, built from ${a} to ${b}. Only Phase 1 is designed in detail (house by house); Phases 2–4 are <i>outline</i> and will be designed in future applications.`,
    programme: 'What will be under construction each year', enabling: 'Enabling', y_now: 'Today', y_play: 'Run through the years', y_pause: 'Pause', y_hint: 'Pick a year to see it on the map.', y_today: 'Nothing has been built yet. The application is still being assessed.',
    y_st: { build: 'being built', done: 'finished', wait: 'later' }, area_ha: a => `${a.toLocaleString('en-GB')} ha`,
    homes_n: n => `${n} homes`, homes_tbd: 'number of homes to be set', zoom_phase: 'Show on map', under_constr: 'under construction (assessment year)',
    phase1_breakdown: 'Phase 1 by parcel', parcel: 'Parcel', tenure_split: 'Phase 1 tenure', ten_tip: 'Show only these on the map', sources: 'Original files behind this tab',
    status_valid: 'In review',
    status_chip: { valid: 'Under consideration · no committee date', agenda: d => `On committee agenda · ${d}`, committee: d => `Committee on ${d}`, decided: d => `Decided: ${d}` },
    list_count: (n, t) => (n === t ? `${t} homes` : `${n} of ${t} homes`), of_n: t => `of ${t} homes`, in_filters: n => `${n} match`, in_view: 'Only what the map shows now', list_none: 'No homes. Clear a filter or zoom out.', list_clear: 'Clear filters',
    parcel_tip: p => `See only parcel ${p}`,
    about: (d) => `Data: Phase 1 Plot Schedule Rev P2 and Apartments Schedule (Oct 2026). Positions georeferenced from the official drawings (≈1–2 m accuracy). Council register checked on ${d}.`,
    sheet_gfp: n => `Ground Floor Plan ${n} of 12`, sheet_1a: 'Site Plan 1A', sheet_1b: 'Site Plan 1B', sheet_mp: 'Parcel Plan', sheet_ph: 'Phasing',
  },
};
let LANG = store.get('rp-lang', (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'pt');
const t = (k, ...a) => { const v = STR[LANG][k] ?? STR.pt[k]; return typeof v === 'function' ? v(...a) : (v ?? k); };
const tm = (k, key) => (STR[LANG][k] || {})[key] ?? key;

/* ---------------- palettes ---------------- */
const BED = { 1: '#38bdf8', 2: '#22c55e', 3: '#facc15', 4: '#f97316', 5: '#ef4444' };
const TEN = { 'Low-Cost Rent': '#e11d48', 'Intermediate': '#f59e0b', 'Private': '#3b82f6' };
const TYP = { 'Detached': '#7c3aed', 'Semi-Detached': '#0ea5e9', 'End Terrace': '#10b981', 'Mid Terrace': '#84cc16', 'Apartment': '#475569' };
const PH = { '1': '#4f6bd8', '2': '#f2b84b', '3': '#e57373', '4': '#9c7ad1' };
const AFFORDABLE = ['Low-Cost Rent', 'Intermediate'];

const TABS = ['explore', 'updates', 'phases', 'prices', 'list'];
const S = { tab: 'explore', mode: 'beds', sel: null, dim: false };   // dim: homes step back while the Council news or the story is on
let D, map, layers = {}, markers = new Map(), ghosts = [], selRing, hoverRing, sun = null, pricesReady = false;
const Filters = window.Filters, Council = window.Council;
// price estimates live in assets/prices.js (window.Prices); every call goes through PX so that a missing
// module, data that has not arrived yet or an error in it never breaks the rest of the app
const PX = (fn, ...a) => { try { const P = window.Prices; return P && typeof P[fn] === 'function' ? P[fn](...a) : undefined; } catch (e) { console.error(e); return undefined; } };

/* ---------------- helpers ---------------- */
const fmtDate = (iso, opts) => {
  if (!iso) return '—';
  const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
  return d.toLocaleDateString(LANG === 'pt' ? 'pt-BR' : 'en-GB', opts || { day: '2-digit', month: '2-digit', year: 'numeric' });
};
const fmtDateTime = iso => new Date(iso).toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const nf = n => (n ?? 0).toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-GB');
const imgKey = k => k ? k.replace(':', '-') : null;
const elevSrc = k => k ? `assets/units/elev/${imgKey(k)}.jpg` : null;
const planSrc = k => k ? `assets/units/plan/${imgKey(k)}.jpg` : null;
const planHD = k => k ? `assets/units/plan-hd/${imgKey(k)}.jpg` : null;
// "M4(3)-2B4P-Type 01" -> image key "m43:2B4P-01" (assets/units/plan/m43-2B4P-01.jpg)
const m43Key = u => { const m = /(\dB\dP)-Type (\d+)/.exec(u.layout || ''); return m ? `m43:${m[1]}-${m[2].padStart(2, '0')}` : null; };
const docUrl = id => `https://planningaccess.bromley.gov.uk/sfc/servlet.shepherd/version/download/${id}`;
const occParts = o => { const m = /^(\d+)B(\d+)P$/.exec(o || ''); return m ? [+m[1], +m[2]] : null; };
const occLabel = o => { const p = occParts(o); return p ? t('occ', p[0], p[1]) : (o || '—'); };
const pill = (txt, color, ghost) => ghost ? `<span class="pill ghost">${txt}</span>`
  : `<span class="pill" style="background:${color}26"><span class="swatch" style="background:${color}"></span>${txt}</span>`;
const area = h => h.kind === 'apartment' ? h.nia : h.gia;
const sheetName = id => id?.startsWith('gfp') ? t('sheet_gfp', id.slice(3)) : ({ site1A: t('sheet_1a'), site1B: t('sheet_1b'), masterplan: t('sheet_mp'), phasing: t('sheet_ph') }[id] || id);
function catOf(h, mode) {
  if (mode === 'beds') return String(h.beds);
  if (mode === 'tenure') return h.tenure;
  if (mode === 'price') return PX('catOf', h) ?? '?';
  return h.plot_type;
}
function colorOf(h, mode = S.mode) {
  if (mode === 'beds') return BED[h.beds] || '#94a3b8';
  if (mode === 'tenure') return TEN[h.tenure] || '#94a3b8';
  if (mode === 'price') return PX('colorOf', h) || '#94a3b8';
  return TYP[h.plot_type] || '#94a3b8';
}
function blockColor(b) {
  if (S.mode === 'tenure') return TEN[b.tenure] || '#475569';
  if (S.mode === 'price') return PX('blockColor', b) || '#334155';
  return '#334155';
}
const phone = () => matchMedia('(max-width: 900px)').matches;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- load ---------------- */
async function load() {
  const get = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const [homes, geo, planning, updates, project, tiles, council] = await Promise.all([
    get('data/homes.json'), get('data/geo.json'), get('data/planning.json'), get('data/updates.json'),
    get('data/project.json'), get('tiles/meta.json'), get('data/council.json'),
  ]);
  D = { homes: homes.homes, blocks: homes.blocks, counts: homes.counts, geo, planning, updates, project, tiles, council };
  D.byId = new Map(D.homes.map(h => [h.id, h]));
  D.blockById = new Map(D.blocks.map(b => [b.id, b]));
  D.houses = D.homes.filter(h => h.kind === 'house');
}

/* ---------------- map ---------------- */
function initMap() {
  map = L.map('map', { preferCanvas: true, zoomControl: false, minZoom: 12, maxZoom: 21, zoomSnap: .5 });
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);
  layers.base = {
    map: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 21, maxNativeZoom: 19, className: 'osm-tiles',
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }),
    sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 21, maxNativeZoom: 19,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics, GIS User Community',
    }),
  };
  layers.base.map.addTo(map);
  map.attributionControl.addAttribution('Drawings: JTP / Berkeley Homes via LB Bromley register');

  // drawings sit between the base map and the vector overlay; phases, parcels and home markers share
  // the overlay pane's single canvas so its hit-testing picks the topmost (house over phase area)
  map.createPane('drawings'); map.getPane('drawings').style.zIndex = 250;

  // phases 1-4 (from the Illustrative Phasing Strategy)
  layers.phases = L.geoJSON(D.geo.phases, {
    style: f => ({ color: PH[f.properties.phase.slice(-1)] }),
    onEachFeature: (f, l) => {
      const id = f.properties.phase.slice(-1);
      l.on('click', e => { L.DomEvent.stopPropagation(e); showPhase(id); });
      l.bindTooltip(() => phaseLabel(id), { className: 'home-tip', sticky: true });
      l.on('mouseover', () => l.setStyle({ fillOpacity: Math.max(.3, phaseStyle(f).fillOpacity + .1) }));
      l.on('mouseout', () => l.setStyle(phaseStyle(f)));
    },
  }).addTo(map);
  layers.phaseLabels = L.layerGroup().addTo(map);

  // Phase 1 parcels (Development Parcel Plan)
  layers.parcels = L.geoJSON(D.geo.parcels, {
    interactive: false,
    style: f => ({ color: f.properties.phase === '1B' ? '#be185d' : '#1d4ed8', weight: 1.4, dashArray: '5 4', fill: false, opacity: .8 }),
  }).addTo(map);
  layers.parcelLabels = L.layerGroup().addTo(map);

  // drawing tiles (only those that exist)
  const idx = {};
  Object.entries(D.tiles.index).forEach(([z, list]) => { idx[z] = new Set(list); });
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const DrawLayer = L.TileLayer.extend({
    getTileUrl(c) { const k = `${c.x}/${c.y}`; return idx[c.z] && idx[c.z].has(k) ? `tiles/${c.z}/${k}.webp` : BLANK; },
  });
  layers.drawings = new DrawLayer('', { pane: 'drawings', minZoom: 16.5, maxZoom: 21, minNativeZoom: 15, maxNativeZoom: D.tiles.max_native_zoom, opacity: .85, bounds: L.latLngBounds(D.tiles.areas.flat()).pad(.05) }).addTo(map);

  // homes
  layers.homes = L.layerGroup().addTo(map);
  document.fonts?.ready.then(() => markers.forEach(m => m.redraw?.()));   // the dots' numbers use the web font
  selRing = L.circleMarker([0, 0], { radius: 12, color: '#0f172a', weight: 3, fill: false, interactive: false });
  hoverRing = L.circleMarker([0, 0], { radius: 14, color: '#0f766e', weight: 4, fill: false, interactive: false });

  // base map and layers, top right; on a phone the base map switch moves into the layers panel (app.css)
  const Ctl = L.Control.extend({
    onAdd() {
      const el = L.DomUtil.create('div', 'map-ctl ly-ctl');
      el.append($('#tpl-layers').content.cloneNode(true));
      L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el);
      const btn = el.querySelector('.ly-btn'), pop = el.querySelector('.ly-pop');
      const open = on => { pop.classList.toggle('hidden', !on); btn.setAttribute('aria-expanded', on); };
      btn.addEventListener('click', () => open(pop.classList.contains('hidden')));
      document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) open(false); });
      el.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.classList.contains('hidden')) { e.stopPropagation(); open(false); btn.focus(); } });
      el.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) setBase(b.dataset.b); });
      return el;
    },
  });
  new Ctl({ position: 'topright' }).addTo(map);
  if (store.get('rp-base', 'map') === 'sat') setBase('sat');

  const phase1 = L.latLngBounds(D.homes.filter(h => h.lat).map(h => [h.lat, h.lon]));
  D.phase1Bounds = phase1;
  D.allBounds = layers.phases.getBounds();
  fitView(phase1, { fly: false });
  buildMarkers();
  map.on('zoomend', onZoom);
  map.on('moveend', () => { if (S.tab === 'list' && $('#f-view').checked) renderList(); });
  map.on('click', () => closeDetail());
  onZoom();
}
function setBase(k) {
  Object.values(layers.base).forEach(l => map.removeLayer(l));
  layers.base[k].addTo(map).bringToBack();
  $$('[data-b]').forEach(x => x.classList.toggle('active', x.dataset.b === k));
  store.set('rp-base', k);
}
// fit into the part of the map that nothing covers: the filters are above, the sheet or the card below (phone) or the
// drawer at the right (computer); `bottom` is a panel the caller has open there, `pins` are markers that must stay whole,
// clear of the filters and of the map buttons in the corner
function fitView(bounds, { maxZoom = 18, fly = true, bottom = 0, pins = [] } = {}) {
  const size = map.getSize(), H = size.y, open = $('#detail').classList.contains('open'), sb = $('#sidebar').classList, small = phone(), story = document.body.classList.contains('cx-story-on');
  const top = pins.length && !story ? 96 : small ? 60 : 70, sheet = !small ? 0 : open ? window.Sheets?.detailHalf() ?? H * .56 : story ? 0 : sb.contains('collapsed') ? 104 : H * .46;
  const drawer = open && !small ? $('#detail').offsetWidth : 0, right = small ? 24 : drawer ? drawer + 36 : 60, low = Math.min(Math.max(sheet, bottom) + 24, H - top - 90);
  const pad = (x = 0, y = 0) => ({ paddingTopLeft: [24, top + y], paddingBottomRight: [right + x, low], maxZoom });
  const corner = $('.leaflet-top.leaflet-right', map.getContainer()), w = corner.offsetWidth, h = corner.offsetTop + corner.offsetHeight;
  const view = p => map._getBoundsCenterZoom(bounds, p);   // where fitBounds would go
  const covered = p => {
    const v = view(p), mid = map.project(v.center, v.zoom).subtract(size.divideBy(2));
    return pins.some(ll => { const q = map.project(ll, v.zoom).subtract(mid); return q.x + 20 > size.x - (drawer && drawer + 24) - w && q.y - 44 < h; });
  };
  let o = pad();
  if (w && covered(o)) { const beside = pad(w), below = pad(0, h + 50 - top); o = view(below).zoom > view(beside).zoom ? below : beside; }   // whichever keeps the map larger
  if (fly && !still()) map.flyToBounds(bounds, { ...o, duration: .8 }); else map.fitBounds(bounds, { ...o, animate: false });
}

function markerRadius() {
  const z = map.getZoom();
  return z < 15 ? 2.5 : z < 16 ? 3.5 : z < 17 ? 4.5 : z < 17.5 ? 6 : z < 18 ? 6.5 : z < 19 ? 7.5 : 9;
}
// a house dot with its bedroom count written in it, so the number reads in every colour mode; drawn from
// radius 6.5 (zoom 17.5), where neighbouring terraced houses stop overlapping
const LABEL_R = 6.5;
function inkOn(hex) {   // the more legible of white / near-black on this fill (WCAG contrast ratio)
  const m = /^#([\da-f]{6})$/i.exec(hex || '');
  if (!m) return '#ffffff';
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255)
    .map(c => (c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));
  const lum = .2126 * r + .7152 * g + .0722 * b;
  return 1.05 / (lum + .05) >= (lum + .05) / .059 ? '#ffffff' : '#0f172a';
}
const HomeDot = L.CircleMarker.extend({
  _updatePath() {
    L.CircleMarker.prototype._updatePath.call(this);
    const ctx = this._renderer._ctx, r = this._radius, txt = this.options.label;
    // only inside the canvas draw pass, like the circle itself (redraw() and setStyle() also call this)
    if (!ctx || !this._renderer._drawing || !txt || r < LABEL_R || this._empty()) return;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.font = `700 ${Math.round(r * 1.3)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const box = ctx.measureText(txt);   // centre the digit's ink, not its em box
    ctx.fillStyle = inkOn(this.options.fillColor);
    ctx.fillText(txt, this._point.x, this._point.y + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    ctx.restore();
  },
});
const homeStyle = h => ({ fillColor: colorOf(h), fillOpacity: S.dim ? .4 : .95, opacity: S.dim ? .45 : 1 });
const ghostRadius = () => Math.max(1.6, markerRadius() * .5);
function buildMarkers() {
  layers.homes.clearLayers(); markers.clear(); ghosts = [];
  const r = markerRadius(), on = [], off = [];
  D.houses.forEach(h => { if (h.lat) (Filters.matches(h) ? on : off).push(h); });
  // homes the filters leave out stay as faint dots that cannot be clicked, so the shape of the scheme is still there
  for (const h of off) ghosts.push(L.circleMarker([h.lat, h.lon], { radius: ghostRadius(), stroke: false, fillColor: '#64748b', fillOpacity: .4, interactive: false }).addTo(layers.homes));
  for (const h of on) {
    const m = new HomeDot([h.lat, h.lon], {
      radius: r, weight: h.approx ? 1.5 : 1.2, color: h.approx ? '#0f172a' : '#ffffff', dashArray: h.approx ? '2 2' : null, label: h.beds ? String(h.beds) : '', ...homeStyle(h),
    });
    m.bindTooltip(() => `<b>${esc(h.id)}</b> · ${t('bed_short', h.beds)} · ${esc(tm('type', h.plot_type))}${PX('tip', h) || ''}`, { className: 'home-tip', direction: 'top', offset: [0, -6] });
    m.on('click', e => { L.DomEvent.stopPropagation(e); select('h', h.id); });
    m.addTo(layers.homes); markers.set(h.id, m);
  }
  for (const b of D.blocks) {
    const n = blockCount(b), m = L.marker([b.lat, b.lon], { icon: blockIcon(b), riseOnHover: true, interactive: n > 0, opacity: n ? (S.dim ? .55 : 1) : .35 });
    if (n) {
      m.bindTooltip(() => `<b>${esc(b.name)}</b> · ${b.count} ${t('apartments')}${n < b.count ? ` · ${t('in_filters', n)}` : ''}`, { className: 'home-tip', direction: 'top', offset: [0, -10] });
      m.on('click', e => { L.DomEvent.stopPropagation(e); select('b', b.id); });
    }
    m.addTo(layers.homes); markers.set(b.id, m);
  }
}
const blockCount = b => b.units.filter(u => Filters.matches(D.byId.get(u))).length;
function setDim(on) {
  if (S.dim === on) return;
  S.dim = on;
  markers.forEach((m, id) => { if (m.setStyle) m.setStyle(homeStyle(D.byId.get(id))); else if (m.options.interactive) m.setOpacity(on ? .55 : 1); });
}
function blockIcon(b) {
  const z = map ? map.getZoom() : 16, s = z < 16 ? 16 : z < 18 ? 22 : 28;
  const sel = S.sel && S.sel.id === b.id ? ' sel' : '', n = blockCount(b);
  return L.divIcon({ className: '', iconSize: [s, s], html: `<div class="blk-icon${sel}" style="background:${n ? blockColor(b) : '#64748b'};font-size:${s < 20 ? 9 : 11}px">${esc(b.id.split(':')[1])}${n && n < b.count && s > 20 ? `<i>${n}</i>` : ''}</div>` });
}
/* phases: faint once the homes are readable; the year picked in the Fases tab or the story makes them stand out */
let year = 0, emphasis = false;
const phaseIn = id => { const c = D.project.phases.find(x => x.id === id).construction; return !year ? '' : D.project.programme.find(x => x.year === year).phases.includes(id) ? 'build' : year > Math.max(...c) ? 'done' : 'wait'; };
function phaseStyle(f) {
  const st = phaseIn(f.properties.phase.slice(-1));
  if (st) return { weight: st === 'build' ? 3.5 : 2, opacity: st === 'wait' ? .6 : 1, dashArray: st === 'wait' ? '4 6' : null, fillOpacity: st === 'build' ? .55 : st === 'done' ? .25 : .03 };
  return { weight: emphasis ? 3 : 2, opacity: .9, dashArray: null, fillOpacity: emphasis ? .35 : map.getZoom() >= 16 ? .06 : .18 };
}
const phaseLabel = id => `${t('phase_n', id)}${phaseIn(id) ? ` · ${tm('y_st', phaseIn(id))}` : ''}`;
function setEmphasis(on) { emphasis = on; if (on && !$('#ly-phases').checked) $('#ly-phases').click(); onZoom(); }
function onZoom() {
  const z = map.getZoom(), r = markerRadius();
  markers.forEach((m, id) => { if (m.setRadius) m.setRadius(r); else m.setIcon(blockIcon(D.blockById.get(id))); });
  ghosts.forEach(m => m.setRadius(ghostRadius()));
  if (S.sel && S.sel.type === 'h') selRing.setRadius(r + 4);
  layers.phases.setStyle(phaseStyle);
  // phase labels from far, parcel labels in between
  layers.phaseLabels.clearLayers();
  if (z < 16 || year) {
    layers.phases.eachLayer(l => {
      const id = l.feature.properties.phase.slice(-1);
      (l.feature.geometry.type === 'MultiPolygon' ? l.feature.geometry.coordinates : [l.feature.geometry.coordinates]).forEach(poly => {
        const c = L.polygon(poly.map(r => r.map(([x, y]) => [y, x]))).getBounds().getCenter();
        L.tooltip({ permanent: true, direction: 'center', className: 'phase-label', interactive: false }).setLatLng(c).setContent(phaseLabel(id)).addTo(layers.phaseLabels);
      });
    });
  }
  layers.parcelLabels.clearLayers();
  if (z >= 16 && z < 18.5 && $('#ly-parcels').checked && !S.dim) {
    layers.parcels.eachLayer(l => {
      const id = l.feature.properties.parcel;
      L.tooltip({ permanent: true, direction: 'center', interactive: true, className: `phase-label parcel-label${Filters.has('parcel', id) ? ' on' : ''}` })
        .setLatLng(l.getBounds().getCenter()).setContent(`<span title="${esc(t('parcel_tip', id))}">${esc(id)}</span>`)
        .on('click', e => { L.DomEvent.stopPropagation(e); if (Filters.only('parcel', id)) fitView(l.getBounds()); }).addTo(layers.parcelLabels);
    });
  }
  $('#opacity-row').classList.toggle('hidden', !$('#ly-drawings').checked || z < layers.drawings.options.minZoom);
}

/* ---------------- selection / detail ---------------- */
// phone: the detail sheet covers the lower part of the map, so keep the home in the strip above it
function focusOn(lat, lon, zoom, fly) {
  // the half-open card's height (from its CSS, never a mid-animation reading); a card the user made full stays full
  const small = phone(), below = small ? (window.Sheets?.detailHalf() ?? $('#detail').offsetHeight) : 0, right = small ? 0 : $('#detail').offsetWidth + 24, size = map.getSize();
  if (fly) {
    const z = Math.max(map.getZoom(), zoom), at = map.unproject(map.project([lat, lon], z).add([right / 2, below / 2]), z);
    if (still()) map.setView(at, z, { animate: false }); else map.flyTo(at, z, { duration: .6 });
  } else {
    const c = map.latLngToContainerPoint([lat, lon]);
    if (small && (c.y > size.y - below - 30 || c.y < 60)) map.panBy([0, c.y - (size.y - below + 60) / 2]);
    else if (!small && c.x > size.x - right - 30) map.panBy([c.x - (size.x - right) / 2, 0]);
  }
}
function select(type, id, opts = {}) {
  const prev = S.sel;
  S.sel = { type, id, unit: opts.unit };
  PX('clear');
  if (type !== 'u') Council.hide();
  if (prev && prev.type === 'b') { const m = markers.get(prev.id); m && m.setIcon(blockIcon(D.blockById.get(prev.id))); }
  map.removeLayer(selRing);
  if (type === 'h') {
    const h = D.byId.get(id);
    if (h.kind === 'apartment') return select('b', 'blk:' + h.block, { unit: id, fly: opts.fly });
    selRing.setLatLng([h.lat, h.lon]).setRadius(markerRadius() + 4);
    if (map.hasLayer(layers.homes)) selRing.addTo(map);
    focusOn(h.lat, h.lon, 18.5, opts.fly);
    showHouse(h);
    sun?.setFocus({ lat: h.lat, lon: h.lon, heightM: 9, label: h.id });
  } else if (type === 'b') {
    const b = D.blockById.get(id);
    const m = markers.get(id); m && m.setIcon(blockIcon(b));
    focusOn(b.lat, b.lon, 18, opts.fly);
    showBlock(b, opts.unit);
    sun?.setFocus({ lat: b.lat, lon: b.lon, heightM: (b.storeys || 3) * 3 + 3, label: b.name });
  } else if (type === 'u') {
    sun?.setFocus(null);
    Council.show(id, opts);
  }
  setHash(type === 'b' && opts.unit ? `h=${opts.unit}` : `${type}=${id}`);
}
function openDetail(title, subHTML, bodyHTML) {
  const inside = $('#d-body').contains(document.activeElement);   // the button that led here is about to go
  $('#d-title').textContent = title;
  $('#d-sub').innerHTML = subHTML;
  $('#d-body').innerHTML = bodyHTML;
  $('#d-body').scrollTop = 0;
  $('#detail').classList.add('open');
  $('#map-hint').style.opacity = 0;   // whoever opened a card already knows how
  if (phone()) $('#sidebar').classList.add('collapsed');
  if (inside) $('#d-close').focus({ preventScroll: true });
  wireFigures();
}
function closeDetail() {
  $('#detail').classList.remove('open');
  PX('clear');
  if (S.sel && S.sel.type === 'b') { const id = S.sel.id; S.sel = null; const m = markers.get(id); m && m.setIcon(blockIcon(D.blockById.get(id))); }
  S.sel = null; map && map.removeLayer(selRing);
  Council.hide();
  sun?.setFocus(null);
  setHash(tabHash(S.tab));
}
function refreshDetail() {
  if (!S.sel || !$('#detail').classList.contains('open')) return;
  const y = $('#d-body').scrollTop;
  if (S.sel.type === 'h') showHouse(D.byId.get(S.sel.id));
  else if (S.sel.type === 'b') showBlock(D.blockById.get(S.sel.id), S.sel.unit);
  else Council.show(S.sel.id);
  $('#d-body').scrollTop = y;
}
const fig = (src, label, full) => src ? `<div class="fig" data-src="${full || src}" data-label="${esc(label)}"><img loading="lazy" src="${src}" alt="${esc(label)}"><span class="tag">${esc(label)}</span><span class="zoom">${t('enlarge')}</span></div>` : '';
function kvRows(rows) { return `<table class="kv">${rows.filter(r => r[1] !== null && r[1] !== undefined && r[1] !== '').map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`; }
function wireFigures() {
  const figs = $$('#d-body .fig');
  const items = figs.map(f => ({ src: f.dataset.src, label: f.dataset.label }));
  const extra = $('#d-body [data-sheet]');
  figs.forEach((f, i) => f.addEventListener('click', () => openLightbox(items, i, $('#d-title').textContent)));
  if (extra) extra.addEventListener('click', () => openSheet(extra.dataset.sheet));
  const cp = $('#d-body [data-copy]');
  if (cp) cp.addEventListener('click', () => { navigator.clipboard?.writeText(location.href).then(() => { cp.textContent = t('copied'); }); });
  $$('#d-body [data-unit]').forEach(r => r.addEventListener('click', () => select('h', r.dataset.unit)));
  $$('#d-body [data-back]').forEach(r => r.addEventListener('click', () => select('b', r.dataset.back)));
  $$('#d-body [data-same]').forEach(r => r.addEventListener('click', () => { Filters.clear(); Filters.setQ(r.dataset.same); showList(); }));
  $$('#d-body [data-zoom-phase]').forEach(r => r.addEventListener('click', () => zoomPhase(r.dataset.zoomPhase)));
  PX('wire', $('#d-body'));
}
function tenurePill(tn) { return tn ? pill(esc(tm('tenure', tn)), TEN[tn] || '#94a3b8') : ''; }
function showHouse(h) {
  const same = D.homes.filter(x => x.housetype === h.housetype).length;
  const body = `
    ${PX('houseCard', h) || ''}
    <div class="figs">${fig(elevSrc(h.img), t('elevation'))}${fig(planSrc(h.img), t('floorplans'), planHD(h.img))}</div>
    ${h.approx ? `<div class="note warn">${t('approx')}</div>` : ''}
    ${kvRows([
      [t('k_occ'), occLabel(h.occupancy)],
      [t('k_type'), esc(tm('type', h.plot_type))],
      [t('k_ht'), esc(h.housetype)],
      [t('k_design'), esc((h.design_option || '').replace('Design Option ', ''))],
      [t('k_tenure'), esc(tm('tenure_long', h.tenure))],
      [t('k_gia'), h.gia ? `${h.gia} m² <span class="muted">(${nf(Math.round(h.gia * 10.7639))} sq ft)</span>` : null],
      [t('k_parking'), h.parking],
      [t('k_access'), esc(tm('acc', h.accessibility))],
      [t('k_handed'), h.handed ? (h.handed === 'Yes' ? t('yes') : t('no')) : null],
      [t('k_parcel'), esc(h.parcel)],
      [t('k_phase'), `${t('phase_n', h.phase)}`],
      [t('k_sheet'), h.sheet ? esc(sheetName(h.sheet)) : null],
    ])}
    <div class="note">${t('same_type', same, esc(h.housetype))} · <a href="#" data-same="${esc(h.housetype)}" onclick="return false">${t('show_same')}</a></div>
    <div class="btn-row">
      <button class="btn" data-copy>${t('copy_link')}</button>
      ${h.sheet ? `<button class="link-btn" data-sheet="${h.sheet}">${t('see_sheet')}</button>` : ''}
    </div>`;
  const sub = [pill(t('beds_n', h.beds), BED[h.beds]), tenurePill(h.tenure), pill(t('phase_n', h.phase), PH['1'])].join('');
  openDetail(h.id, sub, body);
}
function showBlock(b, unitId) {
  const units = b.units.map(u => D.byId.get(u));
  if (unitId) {
    const u = D.byId.get(unitId);
    const body = `
      <p style="margin:0 0 10px"><a href="#" data-back="${b.id}" onclick="return false">${t('back_block')}</a></p>
      ${PX('houseCard', u) || ''}
      <div class="figs">${u.layout ? fig(planSrc(m43Key(u)), `${t('m43_plan')} · ${u.layout.replace('M4(3)-', '')}`, planHD(m43Key(u))) : ''}${fig(planSrc(b.img), t('floorplans_lvl'), planHD(b.img))}${fig(elevSrc(b.img), t('elevation'))}</div>
      ${kvRows([
        [t('k_block'), esc(b.name)], [t('k_level'), u.level != null ? t('level_n', u.level) : null],
        [t('k_occ'), occLabel(u.occupancy)], [t('k_nia'), u.nia ? `${u.nia} m² <span class="muted">(${nf(Math.round(u.nia * 10.7639))} sq ft)</span>` : null],
        [t('k_tenure'), esc(tm('tenure_long', u.tenure))], [t('k_parking'), u.parking], [t('k_access'), esc(tm('acc', u.accessibility))],
        [t('k_layout'), u.layout ? `<a href="${docUrl(u.layout_doc)}" target="_blank" rel="noopener">${esc(u.layout)} ↗</a>` : null],
        [t('k_parcel'), esc(u.parcel)], [t('k_phase'), t('phase_n', u.phase)],
      ])}
      <div class="btn-row"><button class="btn" data-copy>${t('copy_link')}</button><button class="link-btn" data-sheet="${b.sheet}">${t('see_sheet')}</button></div>`;
    openDetail(u.id, [pill(t('beds_n', u.beds), BED[u.beds]), tenurePill(u.tenure), pill(esc(b.name), '#475569')].join(''), body);
    return;
  }
  const byLevel = {};
  units.forEach(u => (byLevel[u.level ?? '?'] ||= []).push(u));
  const est = PX('unitCell', units[0]) !== undefined;   // the estimate column once prices are loaded
  const rows = Object.keys(byLevel).sort((a, c) => a - c).map(l => `<tr class="lvl"><td colspan="${est ? 5 : 4}">${l === '?' ? '—' : t('level_n', +l)}</td></tr>` +
    byLevel[l].map(u => `<tr data-unit="${esc(u.id)}" style="cursor:pointer"><td>${esc(u.id.split('_').pop())}</td><td>${esc(u.occupancy)}</td><td>${tenurePill(u.tenure)}</td><td>${u.nia ? u.nia + ' m²' : '—'}</td>${est ? `<td class="num">${PX('unitCell', u)}</td>` : ''}</tr>`).join('')).join('');
  const mix = Object.entries(b.bed_mix).map(([k, v]) => `${v}× ${t('bed_short', k)}`).join(' · ');
  const body = `
    ${PX('blockCard', b, units) || ''}
    <div class="figs">${fig(elevSrc(b.img), t('elevation'))}${fig(planSrc(b.img), t('floorplans_lvl'), planHD(b.img))}</div>
    ${kvRows([
      [t('k_units'), b.count], [t('k_storeys'), b.storeys], [t('k_mix'), mix],
      [t('k_nia_total'), b.nia_total ? `${nf(b.nia_total)} m²` : null], [t('k_tenure'), esc(tm('tenure_long', b.tenure))],
      [t('k_parcel'), esc(b.parcel)], [t('k_phase'), t('phase_n', b.phase)],
    ])}
    <table class="unit-table"><thead><tr><th>Nº</th><th>${t('m_type')}</th><th>${t('m_tenure')}</th><th>NIA</th>${est ? `<th class="num">${t('th_value')}</th>` : ''}</tr></thead><tbody>${rows}</tbody></table>
    <div class="btn-row"><button class="btn" data-copy>${t('copy_link')}</button><button class="link-btn" data-sheet="${b.sheet}">${t('see_sheet')}</button></div>`;
  openDetail(b.name, [pill(`${b.count} ${t('apartments')}`, '#475569'), tenurePill(b.tenure), pill(t('phase_n', b.phase), PH['1'])].join(''), body);
}
function zoomPhase(id) {
  const ls = []; layers.phases.eachLayer(l => { if (l.feature.properties.phase.slice(-1) === id) ls.push(l); });
  if (ls.length) fitView(L.featureGroup(ls).getBounds());
}
function phaseStats(id) {
  const f = D.geo.phases.features.find(x => x.properties.phase.slice(-1) === id);
  return { area: f ? f.properties.area_ha : null };
}
function showPhase(id) {
  const p = D.project.phases.find(x => x.id === id);
  Council.hide();
  sun?.setFocus(null);
  const st = phaseStats(id);
  const homes = id === '1' ? D.homes.length : null;
  const yrs = p.construction;
  const body = `
    <p style="margin:0">${esc(LANG === 'pt' ? p.desc_pt : p.desc_en)}</p>
    ${kvRows([
      [t('k_phase'), `${t('phase_n', id)} · ${p.type === 'detailed' ? t('detailed') : t('outline')}`],
      [t('k_area'), st.area ? t('area_ha', st.area) : null],
      [t('k_homes'), homes ? `${homes} (${t('houses')} ${D.counts.houses}, ${t('apartments')} ${D.counts.apartments})` : t('homes_tbd')],
      [t('under_constr'), yrs.join(' · ')],
    ])}
    ${id === '1' ? phase1Breakdown() : ''}
    <p class="small muted" style="margin-top:12px">${esc(LANG === 'pt' ? D.project.programme_note_pt : D.project.programme_note_en)}</p>
    <div class="btn-row"><button class="btn primary" data-zoom-phase="${id}">${t('zoom_phase')}</button></div>`;
  openDetail(LANG === 'pt' ? p.title_pt : p.title_en, pill(p.type === 'detailed' ? t('detailed') : t('outline'), p.color), body);
  setHash(`p=${id}`);
}
function phase1Breakdown() {
  const by = {};
  D.homes.forEach(h => { (by[h.parcel] ||= { n: 0, ph: h.phase, beds: {} }).n++; by[h.parcel].beds[h.beds] = (by[h.parcel].beds[h.beds] || 0) + 1; });
  const rows = Object.entries(by).sort((a, b) => a[1].ph.localeCompare(b[1].ph) || a[0].localeCompare(b[0])).map(([k, v]) =>
    `<tr><td>${esc(k)}</td><td>${v.ph}</td><td style="text-align:right">${v.n}</td><td style="width:45%"><div class="mini-bars" style="margin:0">${[1, 2, 3, 4, 5].map(b => v.beds[b] ? `<i style="width:${v.beds[b] / v.n * 100}%;background:${BED[b]}" title="${t('beds_n', b)}: ${v.beds[b]}"></i>` : '').join('')}</div></td></tr>`).join('');
  return `<h4 class="sec-title" style="margin-top:16px">${t('phase1_breakdown')}</h4>
    <table class="unit-table"><thead><tr><th>${t('parcel')}</th><th>${t('phase')}</th><th style="text-align:right">#</th><th>${t('m_beds')}</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small muted">${esc(LANG === 'pt' ? D.project.phase_count_note_pt : D.project.phase_count_note_en)}</p>`;
}

/* ---------------- explore tab ---------------- */
function renderStats() {   // follows the filters
  const on = Filters.active(), list = on ? D.homes.filter(Filters.matches) : D.homes, flats = list.filter(h => h.kind === 'apartment');
  const aff = list.filter(h => AFFORDABLE.includes(h.tenure)).length, blocks = new Set(flats.map(h => h.block)).size;
  $('#stats').innerHTML = [
    [nf(list.length), on ? t('of_n', D.homes.length) : `${t('homes')} · ${t('phase_n', 1)}`], [nf(list.length - flats.length), t('houses')],
    [nf(flats.length), `${t('apartments')} · ${blocks} ${t(blocks === 1 ? 'block' : 'blocks').toLowerCase()}`], [`${nf(aff)} <small style="font-size:12px;color:var(--muted)">${list.length ? Math.round(aff / list.length * 100) : 0}%</small>`, t('affordable')],
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
}
// legend categories of a colour mode: [{ c (category key), col, label }]
function legendCats(mode) {
  if (mode === 'beds') return ['1', '2', '3', '4', '5'].map(c => ({ c, col: BED[c], label: t('beds_n', +c) }));
  if (mode === 'tenure') return Object.keys(TEN).map(c => ({ c, col: TEN[c], label: tm('tenure_long', c) }));
  if (mode === 'price') return PX('cats') || [];
  return Object.keys(TYP).map(c => ({ c, col: TYP[c], label: tm('type', c) }));
}
function renderLegend() {   // the colour key doubles as a filter; its counts follow the other filters
  const mode = S.mode, counts = Filters.counts(mode), on = Filters.state[mode], max = Math.max(1, ...Object.values(counts));
  const note = mode === 'price' ? (PX('legendNote') || '')
    : mode !== 'tenure' ? `<div class="small muted" style="padding:4px 8px"><span class="swatch sq" style="background:#334155"></span> ${t('block')} (A–G2) — ${LANG === 'pt' ? 'apartamentos agrupados por prédio' : 'apartments grouped by block'}</div>` : '';
  $('#legend').innerHTML = legendCats(mode).map(({ c, col, label }) =>
    `<button type="button" data-cat="${esc(c)}" aria-pressed="${on.has(c)}" class="${on.size && !on.has(c) ? 'off' : ''}"><span class="swatch ${c === 'Apartment' ? 'sq' : ''}" style="background:${col}"></span><span>${esc(label)}</span><span class="count">${counts[c] || 0}</span></button>
      <div class="bar"><i style="width:${(counts[c] || 0) / max * 100}%;background:${col}"></i></div>`).join('') + note;
}
function reselect() { map.removeLayer(selRing); if (S.sel && S.sel.type === 'h' && markers.has(S.sel.id) && map.hasLayer(layers.homes)) selRing.addTo(map); }
function renderSheets() {
  const btn = (id, label, cls = '') => `<button class="${cls}" data-open-sheet="${id}" title="${esc(sheetName(id))}">${esc(label)}</button>`;
  $('#sheet-grid').innerHTML = Array.from({ length: 12 }, (_, i) => btn('gfp' + (i + 1), 'GFP ' + (i + 1))).join('') +
    btn('site1A', '1A', '') + btn('site1B', '1B', '') + btn('masterplan', t('sheet_mp'), 'wide') + btn('phasing', t('sheet_ph'), 'wide');
  $$('[data-open-sheet]').forEach(b => b.addEventListener('click', () => openSheet(b.dataset.openSheet)));
}
function openSheet(id) {
  const all = ['gfp1', 'gfp2', 'gfp3', 'gfp4', 'gfp5', 'gfp6', 'gfp7', 'gfp8', 'gfp9', 'gfp10', 'gfp11', 'gfp12', 'site1A', 'site1B', 'masterplan', 'phasing'];
  openLightbox(all.map(s => ({ src: `assets/sheets/${s}.jpg`, label: sheetName(s) })), all.indexOf(id), 'Ravensbourne Place');
}

/* ---------------- filters (assets/filters.js) ---------------- */
const matching = () => D.homes.filter(Filters.matches);
const at = h => { const b = h.kind === 'apartment' ? D.blockById.get('blk:' + h.block) : h; return b && b.lat ? [b.lat, b.lon] : null; };
const filterApi = {
  get map() { return map; }, lang: () => LANG, esc, nf, area,
  homes: () => D.homes, value: h => PX('value', h) || 0, money: v => PX('money', v) || nf(v),
  priceCat: h => PX('catOf', h), priceCats: () => PX('cats') || [], priceReady: () => pricesReady,
  typeName: v => tm('type', v), types: () => Object.keys(TYP), bedsName: v => t('beds_n', +v),
  color: (k, v) => ({ beds: BED, tenure: TEN, type: TYP })[k][v],
  replaceUrl(u) { hashLock = true; history.replaceState(null, '', u); setTimeout(() => { hashLock = false; }, 0); },
  onChange() { buildMarkers(); reselect(); renderLegend(); renderStats(); renderList(); markTenures(); onZoom(); },
  fit() { const pts = matching().map(at).filter(Boolean); if (pts.length) fitView(L.latLngBounds(pts)); },
  showList,
};
function showList() {
  if (phone() && $('#detail').classList.contains('open')) closeDetail();
  switchTab('list');
}
function onlyWheelchair() { Filters.clear(); Filters.setWheel(true); if (phone()) closeDetail(); filterApi.fit(); }

/* search */
function initSearch() {
  const inp = $('#search'), box = $('#suggest');
  let hl = -1, items = [];
  const close = () => { box.classList.add('hidden'); hl = -1; };
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toUpperCase().replace(/\s+/g, '');
    if (q.length < 2) return close();
    items = [...D.blocks.filter(b => b.name.toUpperCase().replace(/\s+/g, '').includes(q)).map(b => ({ type: 'b', id: b.id, label: b.name, sub: `${b.count} ${t('apartments')}` })),
      ...D.homes.filter(h => h.id.toUpperCase().includes(q) || (h.housetype || '').toUpperCase().replace(/\s+/g, '') === q).slice(0, 40)
        .map(h => ({ type: 'h', id: h.id, label: h.id, sub: `${t('bed_short', h.beds)} · ${tm('type', h.plot_type)} · ${tm('tenure', h.tenure)}`, col: colorOf(h) }))].slice(0, 40);
    box.innerHTML = items.length ? items.map((it, i) => `<button data-i="${i}"><span class="swatch ${it.type === 'b' ? 'sq' : ''}" style="background:${it.col || '#334155'}"></span><b>${esc(it.label)}</b><span class="muted small">${esc(it.sub)}</span></button>`).join('')
      : `<div class="muted small" style="padding:10px 12px">—</div>`;
    box.classList.remove('hidden');
  });
  const pick = i => { const it = items[i]; if (!it) return; close(); inp.value = it.label; select(it.type, it.id, { fly: true }); };
  box.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); pick(+b.dataset.i); } });
  inp.addEventListener('keydown', e => {
    if (box.classList.contains('hidden')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); hl = Math.max(0, Math.min(items.length - 1, hl + (e.key === 'ArrowDown' ? 1 : -1)));
      $$('button', box).forEach((b, i) => b.classList.toggle('hl', i === hl));
    } else if (e.key === 'Enter') { pick(hl < 0 ? 0 : hl); } else if (e.key === 'Escape') close();
  });
  inp.addEventListener('blur', () => setTimeout(close, 120));
}

/* ---------------- phases tab ---------------- */
function renderPhases() {
  const P = D.project, Y0 = 2027, Y1 = 2050, pct = y => (y - Y0) / (Y1 - Y0) * 100;
  const ganttRow = (label, years, color, id) => {
    const a = Math.min(...years), b = Math.max(...years);
    return `<div class="row"${id ? ` data-row="${id}"` : ''}><span class="small" style="font-weight:600">${label}</span><div class="track">
      ${years.length > 1 ? `<div class="seg-bar" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%;background:${color};opacity:.35"></div>` : ''}
      ${years.map(y => `<div class="seg-bar" title="${y}" style="left:calc(${pct(y)}% - 6px);width:12px;background:${color}"></div>`).join('')}</div></div>`;
  };
  const counts = {}; D.homes.forEach(h => { counts[h.tenure] = (counts[h.tenure] || 0) + 1; });
  const ten = Object.keys(TEN).map(k => ({ k, n: counts[k] || 0 }));
  $('#tab-phases').innerHTML = `
    <section><p style="margin:0">${t('phases_intro', P.totals.homes_max, P.totals.start, P.totals.completion)}</p></section>
    <section>
      <h4 class="sec-title">${t('programme')}</h4>
      <div class="years"><button type="button" class="icon-btn" id="y-play"></button><div class="seg">${[0, ...P.programme.map(x => x.year)].map(y => `<button type="button" data-year="${y}">${y || t('y_now')}</button>`).join('')}</div></div>
      <p class="year-now" id="y-now" aria-live="polite"></p>
      <div class="card gantt">
        ${ganttRow(t('enabling'), [2028], '#64748b')}
        ${P.phases.map(p => ganttRow(t('phase_n', p.id), p.construction, p.color, p.id)).join('')}
        <div class="axis"><span></span><div class="ticks">${P.programme.map(x => `<span style="left:${pct(x.year)}%">${x.year}</span>`).join('')}</div></div>
        <div class="year-line" id="y-line"><i></i></div>
      </div>
      <p class="small muted" style="margin:8px 0 0">${esc(LANG === 'pt' ? P.programme_note_pt : P.programme_note_en)}</p>
    </section>
    <section>
      ${P.phases.map(p => {
        const st = phaseStats(p.id);
        return `<div class="phase-card" data-phase="${p.id}" role="button" tabindex="0">
          <header><span class="num" style="background:${p.color}">${p.id}</span><div><h3>${esc(LANG === 'pt' ? p.title_pt : p.title_en)}</h3></div></header>
          <p>${esc(LANG === 'pt' ? p.desc_pt : p.desc_en)}</p>
          <div class="meta">${st.area ? `<span class="pill ghost">${t('area_ha', st.area)}</span>` : ''}
            <span class="pill ghost">${p.id === '1' ? t('homes_n', D.homes.length) : t('homes_tbd')}</span>
            <span class="pill ghost">${[...new Set([p.construction[0], p.construction[p.construction.length - 1]])].join('–')}</span></div>
        </div>`;
      }).join('')}
    </section>
    <section>
      <h4 class="sec-title">${t('tenure_split')}</h4>
      <div class="card">
        <div class="mini-bars" style="height:14px;margin:0 0 10px">${ten.map(x => `<i style="width:${x.n / D.homes.length * 100}%;background:${TEN[x.k]}"></i>`).join('')}</div>
        ${ten.map(x => `<button type="button" class="ten-row" data-ten="${x.k}" title="${esc(t('ten_tip'))}"><span class="swatch" style="background:${TEN[x.k]}"></span><span>${esc(tm('tenure_long', x.k))}</span><b>${x.n}</b></button>`).join('')}
      </div>
    </section>
    <section>
      <details class="cx-fold"><summary>${t('sources')}</summary>
      <ul class="doc-list">${P.sources.filter(s => s.id).map(s => `<li><span class="ext">PDF</span><a href="${docUrl(s.id)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul></details>
    </section>`;
  $$('#tab-phases [data-phase]').forEach(c => {
    c.addEventListener('click', () => { showPhase(c.dataset.phase); zoomPhase(c.dataset.phase); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
  });
  $$('#tab-phases [data-ten]').forEach(b => b.addEventListener('click', () => {
    playYears(false); setYear(0); $('#mode-seg [data-mode="tenure"]').click();
    Filters.only('tenure', b.dataset.ten); filterApi.fit();
  }));
  markTenures();
  $$('#tab-phases [data-year]').forEach(b => b.addEventListener('click', () => { playYears(false); setYear(+b.dataset.year, true); }));
  $('#y-play').addEventListener('click', () => playYears(!yearTimer));
  $('#y-line').style.setProperty('--y0', Y0); $('#y-line').style.setProperty('--span', Y1 - Y0);
  drawYear();
}
const markTenures = () => $$('#tab-phases [data-ten]').forEach(b => b.setAttribute('aria-pressed', Filters.has('tenure', b.dataset.ten)));
let yearTimer = 0;
function drawYear() {
  const x = D.project.programme.find(p => p.year === year), line = $('#y-line'); if (!line) return;
  $$('#tab-phases [data-year]').forEach(b => { const on = +b.dataset.year === year; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  $('#y-now').innerHTML = x ? `<b>${esc(LANG === 'pt' ? x.label_pt : x.label_en)}</b>` : `${t('y_today')} ${t('y_hint')}`;
  line.classList.toggle('hidden', !year); line.style.setProperty('--y', year);
  $$('#tab-phases [data-row]').forEach(r => { r.className = 'row ' + phaseIn(r.dataset.row); });
  const b = $('#y-play'); b.innerHTML = yearTimer ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>';
  b.title = t(yearTimer ? 'y_pause' : 'y_play'); b.setAttribute('aria-label', b.title);
}
// the map shows which phases would be under construction in that year
function setYear(y, fit) {
  const was = year; year = y;
  document.body.classList.toggle('year-on', !!y);   // today's Council markers make no sense on a future year
  if (y && !$('#ly-phases').checked) $('#ly-phases').click();
  if (y && fit && !was) { if ($('#detail').classList.contains('open')) closeDetail(); fitView(D.allBounds); }
  onZoom(); drawYear();
}
function playYears(on) {
  clearInterval(yearTimer); yearTimer = 0;
  if (on) {
    const ys = D.project.programme.map(x => x.year), step = () => { const i = ys.indexOf(year); setYear(ys[i + 1], true); if (i + 1 >= ys.length - 1) playYears(false); };
    if (year === ys[ys.length - 1]) year = 0;
    yearTimer = setInterval(step, 2600); step();
  }
  drawYear();
}

/* ---------------- status chip (the Updates tab is assets/council.js) ---------------- */
function statusInfo() {
  const a = D.planning.application;
  const meetings = (D.planning.committee?.meetings || []);
  const today = new Date().toISOString().slice(0, 10);
  const onAgenda = meetings.find(m => m.mentions_application && m.date >= today);
  if (a.decision) return { cls: 'decided', text: tm('status_chip', 'decided')(a.decision) };
  if (onAgenda) return { cls: '', text: tm('status_chip', 'agenda')(fmtDate(onAgenda.date)) };
  if (a.committee_date) return { cls: '', text: tm('status_chip', 'committee')(fmtDate(a.committee_date)) };
  return { cls: '', text: tm('status_chip', 'valid') };
}
function renderStatusChip() {
  const s = statusInfo();
  const chip = $('#status-chip');
  chip.className = 'status-chip ' + s.cls;
  $('#status-chip-text').innerHTML = `<span class="label-long">${esc(s.text)}</span><span class="label-short" style="display:none"></span>`;
  if (matchMedia('(max-width: 900px)').matches) $('#status-chip-text').textContent = statusInfo().cls === 'decided' ? s.text : (D.planning.application.status === 'Valid' ? t('status_valid') : D.planning.application.status);
  chip.onclick = () => switchTab('updates');
}

/* ---------------- list tab ---------------- */
let sortKey = 'id', sortDir = 1;
function initList() {
  const q = $('#f-q');
  q.addEventListener('input', () => Filters.setQ(q.value));
  $('#f-view').addEventListener('change', renderList);
  $('#f-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; 'clear' in b.dataset ? Filters.clear() : Filters.drop(b.dataset.k, b.dataset.v); });
  $$('#list-table [data-k]').forEach(th => {
    th.tabIndex = 0;
    th.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); th.click(); } };
    th.onclick = () => { const k = th.dataset.k; sortDir = sortKey === k ? -sortDir : 1; sortKey = k; renderList(); };
  });
  const body = $('#list-table tbody'), idOf = e => e.target.closest('tr[data-id]')?.dataset.id;
  body.addEventListener('click', e => { const id = idOf(e); if (id) select('h', id, { fly: true }); });
  body.addEventListener('mouseover', e => { const h = D.byId.get(idOf(e)), ll = h && at(h); if (ll) hoverRing.setLatLng(ll).setRadius(markerRadius() + 6).addTo(map); else map.removeLayer(hoverRing); });
  body.addEventListener('mouseleave', () => map.removeLayer(hoverRing));
}
function renderList() {
  const view = $('#f-view').checked && map.getBounds(), rows = matching().filter(h => { const ll = view && at(h); return !view || (ll && view.contains(ll)); });
  const val = h => sortKey === 'area' ? (area(h) || 0) : sortKey === 'value' ? (PX('value', h) || 0) : sortKey === 'plot_type' ? tm('type', h.plot_type) : sortKey === 'tenure' ? tm('tenure', h.tenure) : (h[sortKey] ?? '');
  rows.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sortDir);
  if (document.activeElement !== $('#f-q')) $('#f-q').value = Filters.state.q;
  const chips = Filters.chips();
  $('#f-chips').innerHTML = chips.map(c => `<button type="button" class="chip" data-k="${c.k}" data-v="${esc(c.v)}">${esc(c.label)} <span aria-hidden="true">✕</span></button>`).join('') + (chips.length > 1 ? `<button type="button" class="link-btn" data-clear>${t('list_clear')}</button>` : '');
  $('#f-count').textContent = rows.length ? t('list_count', rows.length, D.homes.length) : t('list_none');
  $$('#list-table th').forEach(th => th.removeAttribute('aria-sort'));
  $$('#list-table [data-k]').forEach(b => {
    const on = b.dataset.k === sortKey; b.classList.toggle('sorted', on); b.classList.toggle('desc', on && sortDir < 0);
    if (on) b.closest('th').setAttribute('aria-sort', sortDir > 0 ? 'ascending' : 'descending');
  });
  $('#list-table tbody').innerHTML = rows.map(h => `<tr data-id="${esc(h.id)}"><td><span class="swatch" style="background:${colorOf(h)}"></span> ${esc(h.id)}</td><td class="num">${PX('short', h) || '—'}</td><td class="num">${h.beds}</td><td class="num">${area(h) || '—'}</td>
    <td>${esc(tm('type', h.plot_type))}<small>${esc(tm('tenure', h.tenure))}</small></td></tr>`).join('');
}

/* ---------------- tabs / i18n / theme ---------------- */
// each tab has its own link (#t=updates, …); the hash keeps a selected home/block/phase while its detail is open
const tabHash = name => name && name !== 'explore' ? `t=${name}` : '';
const tabUrl = name => location.href.split('#')[0] + `#t=${name}`;
function switchTab(name) {
  if (!TABS.includes(name)) return;
  S.tab = name;
  $$('#tabs [data-tab]').forEach(b => { b.classList.toggle('active', b.dataset.tab === name); b.toggleAttribute('aria-current', b.dataset.tab === name); });
  TABS.forEach(n => $('#tab-' + n).classList.toggle('hidden', n !== name));
  if (!$('#detail').classList.contains('open')) setHash(tabHash(name));
  if (name === 'prices') PX('renderTab', $('#tab-prices'));
  if (name === 'list') renderList();
  if (name !== 'phases' && year) { playYears(false); setYear(0); }
  Council.onTab(name); onZoom();
  const sb = $('#sidebar'); if (sb.classList.contains('collapsed')) sb.classList.remove('collapsed');
}
function applyLang() {
  document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-tp]').forEach(el => { el.placeholder = t(el.dataset.tp); });
  $$('[data-ta]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.ta)); el.title = t(el.dataset.ta); });
  $$('#lang-seg button').forEach(b => b.classList.toggle('active', b.dataset.lang === LANG));
  $('#map-hint').textContent = t('hint');
  $('#about-data').textContent = t('about', fmtDate(D.planning.fetched_at));
  renderStats(); renderLegend(); renderSheets(); renderPhases(); renderStatusChip(); renderList(); Filters.paint(); Council.onLang();
  onZoom();   // map labels in the new language
  sun?.setLang(LANG);
  PX('onLang');
  if (S.sel) { const s = S.sel; S.sel = null; select(s.type, s.id, { unit: s.unit }); }
}
function initTheme() {
  const saved = store.get('rp-theme', '');
  if (saved) document.documentElement.dataset.theme = saved;
  $('#theme-btn').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    store.set('rp-theme', document.documentElement.dataset.theme);
  });
}

/* ---------------- hash ---------------- */
let hashLock = false;
function setHash(h) { hashLock = true; history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); setTimeout(() => { hashLock = false; }, 0); }
function readHash() {
  if (hashLock) return;
  const bare = location.hash.slice(1);
  if (TABS.includes(bare)) { switchTab(bare); return; }
  const m = /^#(h|b|p|t|u)=(.+)$/.exec(location.hash);
  if (!m) return;
  const v = decodeURIComponent(m[2]);
  if (m[1] === 'h' && D.byId.has(v)) select('h', v, { fly: true });
  else if (m[1] === 'b' && D.blockById.has(v)) select('b', v, { fly: true });
  else if (m[1] === 'u' && Council.has(v)) select('u', v, { fly: true });
  else if (m[1] === 'p' && D.project.phases.some(x => x.id === v)) { showPhase(v); zoomPhase(v); }
  else if (m[1] === 't') switchTab(v);
}

/* ---------------- lightbox ---------------- */
const LB = { items: [], i: 0, s: 1, x: 0, y: 0, ptrs: new Map(), start: null };
function lbApply() { $('#lb-img').style.transform = `translate(${LB.x}px,${LB.y}px) scale(${LB.s})`; }
function lbFit() {
  const st = $('#lb-stage'), im = $('#lb-img'), sw = st.clientWidth, sh = st.clientHeight, iw = im.naturalWidth || 1, ih = im.naturalHeight || 1;
  LB.s = Math.min(sw / iw, sh / ih) * .96; LB.x = (sw - iw * LB.s) / 2; LB.y = (sh - ih * LB.s) / 2; lbApply();
}
function lbShow() {
  const it = LB.items[LB.i], im = $('#lb-img');
  im.onload = lbFit; im.src = it.src;
  if (im.complete && im.naturalWidth) lbFit();
  $('#lb-cap').textContent = it.label + (LB.items.length > 1 ? ` (${LB.i + 1}/${LB.items.length})` : '');
  $('#lb-open').href = it.src;
  $$('.lb-nav').forEach(b => { b.style.display = LB.items.length > 1 ? 'block' : 'none'; });
}
function openLightbox(items, i, title) {
  LB.items = items.filter(x => x.src); if (!LB.items.length) return;
  LB.i = Math.max(0, Math.min(i, LB.items.length - 1));
  $('#lb-title').textContent = title || '';
  $('#lightbox').classList.add('open'); lbShow();
}
function lbZoom(f, cx, cy) {
  const st = $('#lb-stage').getBoundingClientRect();
  cx = cx ?? st.width / 2; cy = cy ?? st.height / 2;
  const ns = Math.max(.03, Math.min(LB.s * f, 16));
  LB.x = cx - (cx - LB.x) * (ns / LB.s); LB.y = cy - (cy - LB.y) * (ns / LB.s); LB.s = ns; lbApply();
}
function initLightbox() {
  const st = $('#lb-stage');
  const close = () => $('#lightbox').classList.remove('open');
  $('#lb-close').onclick = close;
  $('#lb-fit').onclick = lbFit;
  $('#lb-in').onclick = () => lbZoom(1.3);
  $('#lb-out').onclick = () => lbZoom(1 / 1.3);
  $('#lb-prev').onclick = () => { LB.i = (LB.i - 1 + LB.items.length) % LB.items.length; lbShow(); };
  $('#lb-next').onclick = () => { LB.i = (LB.i + 1) % LB.items.length; lbShow(); };
  st.addEventListener('wheel', e => { e.preventDefault(); const r = st.getBoundingClientRect(); lbZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  st.addEventListener('pointerdown', e => {
    if (e.target.closest('.lb-nav')) return;
    st.setPointerCapture(e.pointerId); LB.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    LB.start = { x: LB.x, y: LB.y, s: LB.s, ptrs: new Map(LB.ptrs) }; st.classList.add('drag');
  });
  st.addEventListener('pointermove', e => {
    if (!LB.ptrs.has(e.pointerId)) return;
    LB.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p0 = LB.start;
    if (LB.ptrs.size === 1 && p0.ptrs.size === 1) {
      const a = [...p0.ptrs.values()][0], b = [...LB.ptrs.values()][0];
      LB.x = p0.x + b.x - a.x; LB.y = p0.y + b.y - a.y; lbApply();
    } else if (LB.ptrs.size === 2 && p0.ptrs.size === 2) {
      const [a1, a2] = [...p0.ptrs.values()], [b1, b2] = [...LB.ptrs.values()];
      const d0 = Math.hypot(a1.x - a2.x, a1.y - a2.y), d1 = Math.hypot(b1.x - b2.x, b1.y - b2.y);
      const r = st.getBoundingClientRect(), cx = (a1.x + a2.x) / 2 - r.left, cy = (a1.y + a2.y) / 2 - r.top;
      const ns = Math.max(.03, Math.min(p0.s * d1 / d0, 16));
      LB.x = cx - (cx - p0.x) * (ns / p0.s) + ((b1.x + b2.x) - (a1.x + a2.x)) / 2;
      LB.y = cy - (cy - p0.y) * (ns / p0.s) + ((b1.y + b2.y) - (a1.y + a2.y)) / 2;
      LB.s = ns; lbApply();
    }
  });
  const up = e => { LB.ptrs.delete(e.pointerId); LB.start = { x: LB.x, y: LB.y, s: LB.s, ptrs: new Map(LB.ptrs) }; if (!LB.ptrs.size) st.classList.remove('drag'); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('dblclick', e => { const r = st.getBoundingClientRect(); lbZoom(2, e.clientX - r.left, e.clientY - r.top); });
  window.addEventListener('keydown', e => {
    if ($('#lightbox').classList.contains('open')) {
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') $('#lb-prev').click(); else if (e.key === 'ArrowRight') $('#lb-next').click();
    } else if (e.key === 'Escape') closeDetail();
  });
  window.addEventListener('resize', () => { if ($('#lightbox').classList.contains('open')) lbFit(); });
}

/* ---------------- sun simulation (assets/sun.js) ---------------- */
// after initUI: a persisted open() collapses the mobile sheet, which the sheet observer must see
function initSun() {
  // default focus: the house nearest the centroid of all homes (in Phase 1A, where most of them are)
  const hs = D.homes.filter(h => h.lat), c = [hs.reduce((a, h) => a + h.lat, 0) / hs.length, hs.reduce((a, h) => a + h.lon, 0) / hs.length];
  const k = Math.cos(c[0] * Math.PI / 180), d2 = h => (h.lat - c[0]) ** 2 + ((h.lon - c[1]) * k) ** 2;
  const h0 = D.houses.filter(h => h.lat).reduce((a, h) => d2(h) < d2(a) ? h : a);
  try { sun = window.SunPath?.create(map, { center: [h0.lat, h0.lon], lang: LANG }) || null; } catch (e) { console.error(e); }
}

/* ---------------- price estimates (assets/prices.js) ---------------- */
// the shared overlay canvas hit-tests the last-drawn layer first: keep the homes on top of anything added later
function raiseHomes() { layers.homes.eachLayer(l => l.bringToFront && l.bringToFront()); }
function initPrices() {
  PX('init', {
    map, D, S, layers, t, tm, esc, nf, fmtDate, store, $, $$, raiseHomes,
    lang: () => LANG,
    select: (type, id, o) => select(type, id, o),
    switchTab: name => switchTab(name),
    // the market data arrived (or failed): redraw what shows estimates
    onReady() { pricesReady = !!PX('cats')?.length; refreshDetail(); filterApi.onChange(); Filters.paint(); },
    setMode(mode) { $(`#mode-seg [data-mode="${mode}"]`)?.click(); },
  });
}

/* ---------------- council news (assets/council.js) ---------------- */
function initCouncil() {
  Council.init({
    map, D, store, esc, nf, fmtDate, fmtDateTime, phone, fitView, openDetail, closeDetail, switchTab, select, setDim, onlyWheelchair,
    lang: () => LANG, emphasis: setEmphasis, closeSun: () => sun?.close(),
  });
  $('.sun-toggle')?.addEventListener('click', () => Council.closeStory(), true);   // one panel at a time at the foot of the map
}

/* ---------------- wiring ---------------- */
function initUI() {
  $$('#tabs [data-tab]').forEach(b => b.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;   // open in a new tab: let the browser follow the link
    e.preventDefault(); switchTab(b.dataset.tab);
  }));
  $('#tab-link').addEventListener('click', () => {
    const btn = $('#tab-link'), url = tabUrl(S.tab);
    const done = ok => {
      btn.querySelector('.tip')?.remove();
      btn.classList.toggle('done', ok);
      btn.insertAdjacentHTML('beforeend', `<span class="tip">${esc(ok ? t('copied') : url)}</span>`);
      clearTimeout(btn._t); btn._t = setTimeout(() => { btn.classList.remove('done'); btn.querySelector('.tip')?.remove(); }, ok ? 1600 : 5000);
    };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: document.title, url }).catch(() => {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => done(true), () => done(false));
  });
  $$('#mode-seg button').forEach(b => b.addEventListener('click', () => {
    if (b.disabled) return;
    S.mode = b.dataset.mode;
    $$('#mode-seg button').forEach(x => x.classList.toggle('active', x === b));
    renderLegend(); buildMarkers(); reselect(); renderList();
  }));
  $$('#lang-seg button').forEach(b => b.addEventListener('click', () => { LANG = b.dataset.lang; store.set('rp-lang', LANG); applyLang(); }));
  $('#d-close').addEventListener('click', closeDetail);
  $('#legend').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) Filters.toggle(S.mode, b.dataset.cat); });
  const toggle = (id, layer, extra) => $(id).addEventListener('change', e => { e.target.checked ? layer().addTo(map) : map.removeLayer(layer()); extra && extra(e.target.checked); onZoom(); });
  toggle('#ly-drawings', () => layers.drawings);
  toggle('#ly-phases', () => layers.phases, on => { on ? layers.phaseLabels.addTo(map) : map.removeLayer(layers.phaseLabels); if (on) { layers.phases.bringToBack(); raiseHomes(); } });
  toggle('#ly-parcels', () => layers.parcels);
  toggle('#ly-homes', () => layers.homes, on => { if (!on) map.removeLayer(selRing); });
  $('#ly-council').addEventListener('change', e => Council.layer(e.target.checked));
  $('#ly-opacity').addEventListener('input', e => layers.drawings.setOpacity(e.target.value / 100));
  const sb = $('#sidebar');
  // mirror the mobile sheet state on <body> so map controls can sit above the sheet
  const syncSheet = () => {
    document.body.classList.toggle('sheet-collapsed', sb.classList.contains('collapsed'));
    document.body.classList.toggle('sheet-expanded', sb.classList.contains('expanded'));
  };
  syncSheet();
  new MutationObserver(syncSheet).observe(sb, { attributes: true, attributeFilter: ['class'] });
  $('#grab').addEventListener('click', () => {
    if (sb.classList.contains('expanded')) { sb.classList.remove('expanded'); sb.classList.add('collapsed'); }
    else if (sb.classList.contains('collapsed')) sb.classList.remove('collapsed');
    else sb.classList.add('expanded');
  });
  window.addEventListener('hashchange', readHash);
  setTimeout(() => { $('#map-hint').style.opacity = 0; }, 7000);
}

load().then(() => {
  initTheme();
  Filters.bind(filterApi);
  Filters.readUrl(D.homes);
  initMap();
  Filters.init(filterApi);
  initUI();
  initSun();
  initSearch();
  initList();
  initLightbox();
  initCouncil();
  applyLang();
  initPrices();   // registers the price module; it fetches data/market/*.json once the map is idle
  readHash();
  $('#loading').remove();
}).catch(err => {
  console.error(err);
  $('#loading').innerHTML = `<div style="max-width:420px;text-align:center">Erro ao carregar os dados / failed to load data.<br><code style="font-size:12px">${esc(err.message)}</code></div>`;
});
})();
