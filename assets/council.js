/* What the Council is doing with the application, in plain words and on the map: the Atualizações tab, the pins, the
   card of each place and of each official body, the guided story and the short card on top of Explorar. The words come from data/council.json,
   the facts from the register (data/planning.json, data/updates.json) through assets/council-core.js.
   app.js owns the map, the drawer and the tabs and passes itself in through init(). */
(() => {
'use strict';

const STR = {
  pt: {
    story: 'Ver a história no mapa', register: 'Abrir no site do Council', whats_new: 'O que mudou', step_of: (i, n) => `Etapa ${i} de ${n}`,
    on_agenda: d => `Na pauta do comitê de ${d}`, on_agenda_lead: 'O pedido entrou na pauta. Os vereadores podem votar nessa reunião.',
    decided: x => `Decisão: ${x}`, decided_lead: d => `O Council registrou a decisão em ${d}.`,
    f_next: 'Próximo comitê', f_none: 'Sem data', f_say: 'Comentários', f_say_s: p => `${p}% contra`, f_new: 'Últimos 7 dias', f_new_s: n => (n === 1 ? 'documento novo' : 'documentos novos'),
    ag_none: 'pauta ainda não saiu', ag_out: 'pauta saiu sem este pedido', ag_in: 'este pedido está na pauta',
    data: 'Dados do pedido', k_ref: 'Referência', k_who: 'Quem pede', k_arch: 'Arquitetura', k_until: 'Prazo para comentar', k_open: 'ainda aceita comentários', k_from: 'Decisão a partir de',
    k_officer: 'Responsável no Council', k_check: 'Última verificação',
    journey: 'Onde o pedido está', st: { done: 'feito', now: 'agora', next: 'ainda falta' }, meetings: 'Próximas reuniões', comment_btn: 'Comentar no site do Council',
    news: 'O que mudou', per: { 7: '7 dias', 30: '30 dias', all: 'Tudo' }, months: 'Documentos por mês', months_h: 'Clique num mês para ver só ele.',
    docs: n => `${n} documento${n === 1 ? '' : 's'}`, dig_none: 'Nada novo neste período com esses filtros.',
    dig: (n, one) => `${one ? 'Chegou' : 'Chegaram'} <b>${n} documento${one ? '' : 's'}</b>.`, dig_top: (x, n) => ` O assunto principal foi <b>${x}</b> (${n}).`,
    dig_off: (n, one) => ` ${one ? 'Um deles é parecer oficial' : `${n} são pareceres oficiais`}.`,
    com: (n, a, f) => `${n} comentário${n === '1' ? '' : 's'} do público${a === n ? (n === '1' ? ', contra' : ', todos contra') : f === n ? (n === '1' ? ', a favor' : ', todos a favor') : `: ${a} contra e ${f} a favor`}.`,
    voice: 'Quem enviou', voice_all: 'Todos', theme: 'Assunto', theme_x: 'Ver todos os assuntos', src: 'fonte', srcs: 'fontes', original: 'Título original',
    late: d => `escrito em ${d}, entrou no registro só depois`, more: n => `Ver mais ${n}`, more_days: 'Ver dias anteriores', ago: n => (n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`),
    dl: { consultation_deadline: 'Prazo para comentar', earliest_decision_date: 'Decisão a partir de' }, dl_c: (x, a, b) => `${x}: passou de ${a} para ${b}`,
    met: 'O comitê se reuniu e este pedido não estava na pauta', analyst: d => `Resumo escrito em ${d}`,
    bodies: 'O que dizem os órgãos oficiais', bodies_h: 'O Council ouve especialistas antes de decidir. Eles aconselham; quem decide é o comitê. Clique num nome para ler o resumo e ver no mapa os lugares de que ele fala.',
    stance: { against: 'Se opõe', changes: 'Pede mudanças', ok: 'Sem objeção', private: 'Sem detalhes' }, b_filter: 'Posição', b_all: 'Todos', b_go: 'Ver o que cada órgão disse', b_sum: n => (n ? `Resumo e ${n} ${n === 1 ? 'lugar' : 'lugares'} no mapa` : 'Resumo do parecer'),
    f_off: 'Órgãos oficiais', f_off_s: (a, c) => `${a} ${a === 1 ? 'se opõe' : 'se opõem'}, ${c} ${c === 1 ? 'pede' : 'pedem'} mudanças`,
    b_asks: 'O que pede', b_map: 'Lugares de que fala', b_letters: n => (n === 1 ? 'Carta' : 'Cartas, da mais nova para a mais antiga'), b_read: 'ler a carta', b_next: 'Próximo órgão',
    b_unread: d => `Chegou outra carta em ${d}, ainda sem resumo.`, b_none: 'Ainda sem resumo.', b_how: 'Resumo escrito a partir da carta, que está em inglês no site do Council.', p_said: 'O que os órgãos dizem deste lugar',
    people: 'O que o público disse', people_t: (n, a, f) => `<b>${n}</b> comentários desde junho: <b>${a}</b> contra e <b>${f}</b> a favor.`, against: 'Contra', support: 'A favor',
    people_o: n => `${n} comentários neutros não entram no gráfico.`, table: 'Ver em tabela', month: 'Mês',
    glossary: 'Palavras difíceis', glossary_h: 'Clique num termo.', files: 'Arquivos originais', files_h: n => `${n} documentos, com o título em inglês do registro`,
    f_ph: 'Buscar no título original', f_cat: 'Todas as categorias', f_n: (n, t) => `${n} de ${t}`, f_all: 'Todos no site do Council',
    prec: { plan: 'Local conforme a planta', approx: 'Local aproximado', area: 'Vale para a área toda' }, why: 'Por que importa', p_docs: 'Documentos sobre este lugar', p_next: 'Próximo lugar',
    p_wheel: 'Mostrar os 40 no mapa', p_block: 'Abrir o Prédio F', copy: 'Copiar link', new_: 'novo', week: 'novidade desta semana', pin: (x, n) => `${x}: ${n} documento${n === 1 ? '' : 's'}`,
    s_label: 'História do pedido', s_prev: 'Anterior', s_next: 'Próximo', s_end: 'Fechar', s_play: 'Tocar sozinho', s_pause: 'Pausar', s_close: 'Fechar a história',
    s_since: 'Desde então', s_since_t: (n, x) => `${n === 1 ? 'Entrou 1 documento' : `Entraram ${n} documentos`} depois disso: ${x}.`, s_now: 'Agora', and: ' e ',
    s_none: d => `O próximo comitê é em ${d}, e a pauta ainda não saiu.`, s_out: d => `O próximo comitê é em ${d}, mas a pauta saiu sem este pedido.`, s_in: d => `Este pedido está na pauta do comitê de ${d}.`,
  },
  en: {
    story: 'See the story on the map', register: 'Open on the Council site', whats_new: 'What changed', step_of: (i, n) => `Step ${i} of ${n}`,
    on_agenda: d => `On the committee agenda for ${d}`, on_agenda_lead: 'The application is on the agenda. Councillors may vote at that meeting.',
    decided: x => `Decision: ${x}`, decided_lead: d => `The Council recorded the decision on ${d}.`,
    f_next: 'Next committee', f_none: 'No date', f_say: 'Comments', f_say_s: p => `${p}% against`, f_new: 'Last 7 days', f_new_s: n => (n === 1 ? 'new document' : 'new documents'),
    ag_none: 'agenda not out yet', ag_out: 'agenda out without this application', ag_in: 'this application is on the agenda',
    data: 'Application details', k_ref: 'Reference', k_who: 'Applicant', k_arch: 'Architect', k_until: 'Comment deadline', k_open: 'still open for comments', k_from: 'Earliest decision',
    k_officer: 'Council case officer', k_check: 'Last checked',
    journey: 'Where the application stands', st: { done: 'done', now: 'now', next: 'still to come' }, meetings: 'Next meetings', comment_btn: 'Comment on the Council site',
    news: 'What changed', per: { 7: '7 days', 30: '30 days', all: 'All' }, months: 'Documents per month', months_h: 'Click a month to see only that one.',
    docs: n => `${n} document${n === 1 ? '' : 's'}`, dig_none: 'Nothing new in this period with these filters.',
    dig: (n, one) => `<b>${n} document${one ? '' : 's'}</b> came in.`, dig_top: (x, n) => ` The main subject was <b>${x}</b> (${n}).`,
    dig_off: (n, one) => ` ${one ? 'One is an official response' : `${n} are official responses`}.`,
    com: (n, a, f) => `${n} public comment${n === '1' ? '' : 's'}${a === n ? (n === '1' ? ', against' : ', all against') : f === n ? (n === '1' ? ', in favour' : ', all in favour') : `: ${a} against and ${f} in favour`}.`,
    voice: 'Sent by', voice_all: 'Everyone', theme: 'Subject', theme_x: 'See every subject', src: 'source', srcs: 'sources', original: 'Original title',
    late: d => `written on ${d}, reached the register later`, more: n => `See ${n} more`, more_days: 'See earlier days', ago: n => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`),
    dl: { consultation_deadline: 'Comment deadline', earliest_decision_date: 'Earliest decision' }, dl_c: (x, a, b) => `${x}: moved from ${a} to ${b}`,
    met: 'The committee met and this application was not on the agenda', analyst: d => `Summary written on ${d}`,
    bodies: 'What the official bodies say', bodies_h: 'The Council hears from specialists before deciding. They advise; the committee decides. Click a name to read the summary and see on the map the places it talks about.',
    stance: { against: 'Objects', changes: 'Wants changes', ok: 'No objection', private: 'No details' }, b_filter: 'Position', b_all: 'All', b_go: 'See what each body said', b_sum: n => (n ? `Summary and ${n} place${n === 1 ? '' : 's'} on the map` : 'Summary of the letter'),
    f_off: 'Official bodies', f_off_s: (a, c) => `${a} ${a === 1 ? 'objects' : 'object'}, ${c} ${c === 1 ? 'wants' : 'want'} changes`,
    b_asks: 'What it asks for', b_map: 'Places it talks about', b_letters: n => (n === 1 ? 'Letter' : 'Letters, newest first'), b_read: 'read the letter', b_next: 'Next body',
    b_unread: d => `Another letter came in on ${d}; it has no summary yet.`, b_none: 'No summary yet.', b_how: 'Summary written from the letter, which is on the Council site.', p_said: 'What the official bodies say about this place',
    people: 'What the public said', people_t: (n, a, f) => `<b>${n}</b> comments since June: <b>${a}</b> against and <b>${f}</b> in favour.`, against: 'Against', support: 'In favour',
    people_o: n => `${n} neutral comments are not in the chart.`, table: 'See as a table', month: 'Month',
    glossary: 'Hard words', glossary_h: 'Click a term.', files: 'Original files', files_h: n => `${n} documents, with the register’s own titles`,
    f_ph: 'Search the original title', f_cat: 'All categories', f_n: (n, t) => `${n} of ${t}`, f_all: 'All on the Council site',
    prec: { plan: 'Position from the drawings', approx: 'Approximate position', area: 'Applies to the whole area' }, why: 'Why it matters', p_docs: 'Documents about this place', p_next: 'Next place',
    p_wheel: 'Show the 40 on the map', p_block: 'Open Block F', copy: 'Copy link', new_: 'new', week: 'new this week', pin: (x, n) => `${x}: ${n} document${n === 1 ? '' : 's'}`,
    s_label: 'Story of the application', s_prev: 'Back', s_next: 'Next', s_end: 'Close', s_play: 'Play', s_pause: 'Pause', s_close: 'Close the story',
    s_since: 'Since then', s_since_t: (n, x) => `${n} document${n === 1 ? ' has' : 's have'} come in since: ${x}.`, s_now: 'Now', and: ' and ',
    s_none: d => `The next committee is on ${d}, and its agenda is not out yet.`, s_out: d => `The next committee is on ${d}, but its agenda came out without this application.`, s_in: d => `This application is on the agenda of the ${d} committee.`,
  },
};

const P = {
  landmark: 'M3 21h18M5 21V10M9.7 21V10M14.3 21V10M19 21V10M12 3l9 6H3z',
  drop: 'M12 3s6.5 6.6 6.5 11.3a6.5 6.5 0 01-13 0C5.5 9.6 12 3 12 3z',
  bus: 'M5.5 4h13A1.5 1.5 0 0120 5.5v10a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 15.5v-10A1.5 1.5 0 015.5 4zM4 11h16M7.5 17v2.5M16.5 17v2.5M8 14h.01M16 14h.01',
  tree: 'M12 21.5V11M12 15.5c-4 0-7-2-7-5.2 0-1.9 1.1-3.4 2.7-4C8.3 3.9 10 2.7 12 2.7s3.7 1.2 4.3 3.6c1.6.6 2.7 2.1 2.7 4 0 3.2-3 5.2-7 5.2z',
  wind: 'M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h7',
  heart: 'M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0112 6.9a4.6 4.6 0 018.5 2.4c0 6.2-8.5 11.2-8.5 11.2z',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5.5h4V20',
  shield: 'M12 3l7.5 2.8v5.7c0 4.6-3.2 7.9-7.5 9.5-4.3-1.6-7.5-4.9-7.5-9.5V5.8z',
  file: 'M6.5 3H14l4.5 4.5V21h-12zM14 3v4.5h4.5M9.5 12.5h6M9.5 16.5h6',
  gate: 'M13 4h5.5A1.5 1.5 0 0120 5.5v13a1.5 1.5 0 01-1.5 1.5H13M4 12h11M11 8l4 4-4 4',
  walk: 'M13.2 5.8a1.7 1.7 0 100-3.4 1.7 1.7 0 000 3.4zM12.4 8.6l-1.6 5.6 3.4 2.6 1.3 4.7M10.8 14.2l-1 3.7-2.8 3.6M12.4 8.6l-3.6 1.7-1 3.2M12.4 8.6l2 2.7 3 .8',
  leaf: 'M5 20C4 11 9 5 20 4c0 11-5.5 16.5-13.5 14.5M5 20c1.5-5 4.5-8.5 9-10.5',
  wheel: 'M10.5 4.2h.01M10.5 7.5v7H15l2.5 5H19M10.5 10.5h4M8 12.3a4.6 4.6 0 105.9 5.7',
  cal: 'M4.5 5.5h15v15h-15zM4.5 10h15M8.5 3v4M15.5 3v4',
  people: 'M9 11.5a3.7 3.7 0 100-7.4 3.7 3.7 0 000 7.4zM2.5 20c.4-3.5 3-5.3 6.5-5.3s6.1 1.8 6.5 5.3M15.8 4.5a3.6 3.6 0 010 6.7M18.2 14.9c1.9.7 3.1 2.4 3.3 5.1',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  horse: 'M8.6 20.5H5.8v-2.6A10 10 0 013.5 11a8.5 8.5 0 0117 0 10 10 0 01-2.3 6.9v2.6h-2.8c1.2-2.8 1.9-5.9 1.9-9.1a5.3 5.3 0 00-10.6 0c0 3.2.7 6.3 1.9 9.1z',
  edit: 'M4.5 19.5h4L19 9l-4-4L4.5 15.5z', lock: 'M6 11h12v9H6zM8.8 11V7.8a3.2 3.2 0 016.4 0V11',
  check: 'M5 12.5l4.5 4.5L19 7.5', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14',
};
const icon = (k, cls = '') => `<svg class="cx-i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k] || P.file}"/></svg>`;

let A, C, core, items = [], today = '', pins, rings, placeAt = null, bodyAt = null, stepAt = null, tabName = 'explore', lastPeriod = '';
const N = { period: '30', theme: '', voice: '', stance: '', days: 8, open: new Set(), cat: '', q: '', files: 25 };   // what the tab is showing
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const s = (k, ...a) => { const v = STR[A.lang()][k]; return typeof v === 'function' ? v(...a) : v; };
const tx = (o, k) => o[k ? `${k}_${A.lang()}` : A.lang()] || '';
const e = x => A.esc(x);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const placeOf = id => core.places.find(p => p.id === id), bodyOf = id => core.bodies.find(b => b.id === id), themeBy = id => core.themes.find(t => t.id === id);
// the position of an official body: a coloured mark, always with its name beside it
const MARK = { against: 'close', changes: 'edit', ok: 'check', private: 'lock' };
const mark = k => `<i class="cx-mk ${k}" aria-hidden="true">${icon(MARK[k])}</i>`;
const stance = k => `<b class="cx-st">${mark(k)}${s('stance')[k]}</b>`;
const answers = () => core.responses(items);
const bodyBtn = (b, l, label) => `<button type="button" class="cx-place" data-cx="body:${b.id}" aria-label="${e(label ? `${label}: ${tx(b)}` : `${tx(b)}: ${s('stance')[l.stance]}`)}">${mark(l.stance)}${e(label || tx(b))}</button>`;
const inP = d => core.inPeriod(d.when, N.period, today);
const day = (d, o = { day: 'numeric', month: 'short' }) => A.fmtDate(d, o).replace(/\./g, '');
const lower = x => (/^(Green|Grey|[A-Z]{2})/.test(x) ? x : x[0].toLowerCase() + x.slice(1));
const agendaIs = m => (m.mentions_application ? 'in' : m.agenda_published ? 'out' : 'none'), agenda = m => s('ag_' + agendaIs(m));

/* ---------------- terms explained in place ---------------- */
let terms = [], termRx = null;
function initTerms() {
  terms = [];
  C.glossary.forEach((g, i) => [...g.term.replace(/\s*\(([A-Z]{2,4})\)/, ' / $1').split(' / '), ...(g.aka || [])].forEach(x => terms.push([x.trim(), i])));
  const names = terms.map(x => x[0]).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  termRx = new RegExp(`(^|[^\\p{L}\\p{N}-])(${names.join('|')})(?![\\p{L}\\p{N}-])`, 'giu');
}
// plain text -> HTML with the first mention of each glossary term turned into a button
function gloss(text) {
  const done = new Set();
  return e(text).replace(termRx, (all, pre, w) => {
    const hit = terms.find(x => (x[0].length < 4 ? x[0] === w : x[0].toLowerCase() === w.toLowerCase())); if (!hit || done.has(hit[1])) return all;
    done.add(hit[1]);
    return `${pre}<button type="button" class="cx-g" data-cx="term:${hit[1]}">${w}</button>`;
  });
}
let gpop = null;
function showTerm(i, btn) {
  hideTerm();
  const g = C.glossary[i];
  gpop = document.createElement('div');
  gpop.className = 'cx-gpop'; gpop.setAttribute('role', 'status');
  gpop.innerHTML = `<b>${e(g.term)}</b><p>${e(tx(g))}</p>`;
  document.body.append(gpop);
  const r = btn.getBoundingClientRect(), w = gpop.offsetWidth, h = gpop.offsetHeight;
  gpop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  gpop.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
}
function hideTerm() { gpop?.remove(); gpop = null; }

/* ---------------- where it stands ---------------- */
function now() {
  const a = A.D.planning.application, steps = core.journey(A.D.planning, today), i = steps.findIndex(x => x.state === 'now');
  const m = core.nextMeeting(A.D.planning, today);
  if (a.decision) return { i: steps.length - 2, title: s('decided', a.decision), lead: s('decided_lead', A.fmtDate(a.decision_date)), steps };
  if (m && m.mentions_application) return { i, title: s('on_agenda', day(m.date)), lead: s('on_agenda_lead'), steps };
  const c = steps[i].id === 'consultation' ? C.consult_lead : C.steps[i];
  return { i, title: tx(c, 'now'), lead: tx(c, 'lead'), steps };
}
const weekDocs = () => items.filter(d => core.inPeriod(d.when, '7', today));

function renderNow() {   // the short card on top of Explorar
  const el = $('#cx-now'); if (!el) return;
  const n = now(), m = core.nextMeeting(A.D.planning, today), w = weekDocs().length;
  el.innerHTML = `<div class="cx-now">
    <div class="cx-now-h"><b>${e(n.title)}</b><span>${s('step_of', n.i + 1, n.steps.length)}</span></div>
    <div class="cx-bar" aria-hidden="true">${n.steps.map(x => `<i class="${x.state}"></i>`).join('')}</div>
    <p>${gloss(n.lead)}${m ? ` ${s('f_next')}: ${day(m.date)}.` : ''}</p>
    <div class="cx-now-b"><button type="button" class="btn primary" data-cx="story">${icon('play')}${s('story')}</button>
      <button type="button" class="btn" data-cx="news">${s('whats_new')}${w ? `<span class="cx-n">${w}</span>` : ''}</button></div></div>`;
}

function heroHTML() {
  const pl = A.D.planning, a = pl.application, n = now(), m = core.nextMeeting(pl, today), c = core.comments(pl, A.D.updates, 'all', today), w = weekDocs().length;
  const off = answers(), n_ = k => off.filter(r => r.letter?.stance === k).length;
  const fact = (to, k, big, sub) => `<button type="button" class="cx-fact" data-cx="${to}"><span>${k}</span><b>${big}</b><small>${sub}</small></button>`;
  const row = (k, v) => (v ? `<tr><td>${k}</td><td>${v}</td></tr>` : '');
  return `<section class="cx-hero">
      <h3>${e(n.title)}</h3>
      <p>${gloss(n.lead)}</p>
      <div class="cx-facts">
        ${fact('jump:committee', s('f_next'), m ? day(m.date) : s('f_none'), m ? agenda(m) : '')}
        ${fact('jump:people', s('f_say'), A.nf(c.total), s('f_say_s', Math.round(c.against / c.total * 100)))}
        ${fact('jump:bodies', s('f_off'), A.nf(off.length), s('f_off_s', n_('against'), n_('changes')))}
        ${fact('jump:week', s('f_new'), A.nf(w), s('f_new_s', w))}
      </div>
      <button type="button" class="btn primary cx-wide" data-cx="story">${icon('play')}${s('story')}</button>
      <details class="cx-fold cx-quiet"><summary>${s('data')}</summary>
        <table class="kv">${row(s('k_ref'), e(a.reference))}${row(s('k_who'), e(a.applicant))}${row(s('k_arch'), e(A.D.project.architect))}
          ${row(s('k_until'), `${A.fmtDate(a.consultation_deadline)}${a.open_for_comments ? ` <span class="muted">(${s('k_open')})</span>` : ''}`)}
          ${row(s('k_from'), A.fmtDate(a.earliest_decision_date))}${row(s('k_officer'), e(a.officer))}${row(s('k_check'), A.fmtDateTime(pl.fetched_at))}</table>
        <a class="cx-ext" href="${e(a.url)}" target="_blank" rel="noopener">${s('register')} ↗</a>
      </details>
    </section>`;
}

/* ---------------- the path to a decision ---------------- */
function journeyHTML() {
  const pl = A.D.planning, a = pl.application, n = now(), at = stepAt ?? n.i, x = n.steps[at], st = C.steps[at];
  const ms = (pl.committee?.meetings || []).filter(m => m.date >= today);
  const extra = x.id === 'committee' && ms.length
    ? `<h6>${s('meetings')}</h6><ul class="cx-meet">${ms.map(m => `<li><a href="${e(m.url)}" target="_blank" rel="noopener">${day(m.date, { day: 'numeric', month: 'long', year: 'numeric' })} ↗</a><span>${agenda(m)}</span></li>`).join('')}</ul>`
    : x.id === 'consultation' && a.open_for_comments ? `<a class="cx-ext" href="${e(a.url)}" target="_blank" rel="noopener">${s('comment_btn')} ↗</a>`
    : x.id === 'assessment' ? `<button type="button" class="cx-link" data-cx="jump:bodies">${s('b_go')}</button>` : '';
  return `<h4 class="sec-title">${s('journey')}</h4>
    <ol class="cx-steps">${n.steps.map((y, i) => `<li class="${y.state}"><button type="button" data-cx="step:${i}" aria-pressed="${i === at}" aria-label="${e(`${i + 1}. ${tx(C.steps[i])}, ${s('st')[y.state]}`)}" title="${e(tx(C.steps[i]))}">${y.state === 'done' ? icon('check') : i + 1}</button></li>`).join('')}</ol>
    <div class="cx-step"><h5>${e(tx(st))}</h5><span class="cx-when">${s('st')[x.state]}${x.date ? ` · ${A.fmtDate(x.date)}` : ''}</span><p>${gloss(tx(st, 'what'))}</p>${extra}</div>`;
}

/* ---------------- what changed ---------------- */
function newsHTML() {
  const per = items.filter(inP), byV = x => !N.voice || x.voice === N.voice, byT = x => !N.theme || x.theme === N.theme;
  const shown = per.filter(x => byV(x) && byT(x)), count = (list, k) => list.reduce((o, x) => { o[x[k]] = (o[x[k]] || 0) + 1; return o; }, {});
  const nT = count(per.filter(byV), 'theme'), nV = count(per.filter(byT), 'voice');
  const seg = ['7', '30', 'all'].map(k => `<button type="button" data-cx="period:${k}" class="${N.period === k ? 'active' : ''}" aria-pressed="${N.period === k}">${s('per')[k]}</button>`).join('');
  const themes = [...core.themes].sort((a, b) => a.order - b.order).map(t => `<button type="button" class="cx-theme" data-cx="theme:${t.id}" aria-pressed="${N.theme === t.id}"${nT[t.id] || N.theme === t.id ? '' : ' disabled'}>${icon(t.icon)}<b>${A.nf(nT[t.id] || 0)}</b><span>${e(tx(t))}</span></button>`).join('');
  const voices = [['', s('voice_all'), '', Object.values(nV).reduce((a, b) => a + b, 0)], ...C.voices.map(v => [v.id, tx(v), tx(v, 'hint'), nV[v.id] || 0])]
    .map(([id, name, hint, n]) => `<button type="button" class="chip${N.voice === id ? ' active' : ''}" data-cx="voice:${id}" aria-pressed="${N.voice === id}" title="${e(hint)}"${n || N.voice === id ? '' : ' disabled'}>${e(name)} <small>${A.nf(n)}</small></button>`).join('');
  return `<div class="cx-head"><h4 class="sec-title">${s('news')}</h4><div class="seg">${seg}</div></div>
    ${monthsHTML(byV, byT)}
    <p class="cx-digest" aria-live="polite">${digest(shown)}</p>
    <div class="cx-themes" role="group" aria-label="${s('theme')}">${themes}</div>
    <div class="chips cx-voices" role="group" aria-label="${s('voice')}">${voices}</div>
    ${N.theme ? themeHTML(themeBy(N.theme), shown) : ''}
    ${feedHTML(shown)}`;
}
// one column per month since the application: it shows when things happened and works as the date filter
function monthsHTML(byV, byT) {
  const n = {}; items.filter(x => byV(x) && byT(x)).forEach(x => { const m = x.when.slice(0, 7); n[m] = (n[m] || 0) + 1; });
  const list = []; for (let m = items[items.length - 1].when.slice(0, 7); m <= today.slice(0, 7); m = CouncilCore.addDays(m + '-28', 5).slice(0, 7)) list.push(m);
  const max = Math.max(1, ...Object.values(n));
  return `<div class="cx-months" role="group" aria-label="${s('months')}. ${s('months_h')}">${list.map(m => {
    const v = n[m] || 0, name = A.fmtDate(m + '-15', { month: 'long', year: 'numeric' });
    return `<button type="button" data-cx="period:${m}" aria-pressed="${N.period === m}" aria-label="${e(name)}: ${s('docs', v)}" title="${e(name)}: ${s('docs', v)}"${v || N.period === m ? '' : ' disabled'}><small>${A.nf(v)}</small><i style="height:${v ? Math.max(3, Math.round(v / max * 44)) : 0}px"></i><span>${day(m + '-15', { month: 'short' })}</span></button>`;
  }).join('')}</div>`;
}
function digest(shown) {
  const c = N.theme || N.voice && N.voice !== 'public' ? null : core.comments(A.D.planning, A.D.updates, N.period, today);
  let out = '';
  if (shown.length) {
    out = s('dig', A.nf(shown.length), shown.length === 1);
    const by = {}; shown.forEach(x => { if (x.theme !== 'general') by[x.theme] = (by[x.theme] || 0) + 1; });
    const [top, n] = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || [];
    if (!N.theme && n > 1) out += s('dig_top', e(lower(tx(themeBy(top)))), A.nf(n));
    const off = shown.filter(x => x.voice === 'official').length;
    if (off && !N.voice) out += s('dig_off', A.nf(off), off === 1);
  } else if (!c?.total) return s('dig_none');
  if (c?.total) out += ` ${s('com', A.nf(c.total), A.nf(c.against), A.nf(c.support))}`;
  return out;
}
const placeBtn = p => `<button type="button" class="cx-place" data-cx="place:${p.id}">${icon('pin')}${e(tx(p))}</button>`;
function themeHTML(t, shown) {
  const ps = core.places.filter(p => p.theme === t.id && shown.some(x => x.places.includes(p.id)));
  const said = answers().filter(r => r.letter && r.letter.stance !== 'private' && r.docs[0].theme === t.id).map(r => bodyBtn(r.body, r.letter));
  return `<div class="cx-why"><div class="cx-why-h">${icon(t.icon)}<b>${e(tx(t))}</b><button type="button" class="cx-link" data-cx="theme:">${s('theme_x')}</button></div>
    <p>${gloss(tx(t, 'why'))}</p>${ps.length || said.length ? `<div class="cx-places">${ps.map(placeBtn).join('')}${said.join('')}</div>` : ''}</div>`;
}
function feedHTML(shown) {
  const days = new Map(), at = d => days.get(d) || days.set(d, { docs: [], ev: [] }).get(d);
  shown.forEach(x => at(x.when).docs.push(x));
  if (!N.theme && !N.voice) events().filter(x => core.inPeriod(x.when, N.period, today)).forEach(x => at(x.when).ev.push(x));
  const list = [...days].sort((a, b) => b[0].localeCompare(a[0]));
  return `<div class="cx-feed">${list.slice(0, N.days).map(([d, { docs, ev }]) => {
    const groups = new Map(); docs.forEach(x => { const k = x.name.pt + x.voice; (groups.get(k) || groups.set(k, []).get(k)).push(x); });
    const rank = g => ['official', 'developer', 'public'].indexOf(g[0].voice) * 2 + (g[0].theme === 'general');
    const rows = [...groups.values()].sort((x, y) => rank(x) - rank(y)), full = N.open.has(d) || rows.length <= 7, ago = CouncilCore.daysBetween(d, today);
    return `<div class="cx-day"><h5>${day(d, { day: 'numeric', month: 'long', ...(d.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}) })}${ago <= 30 ? ` <span>${s('ago', ago)}</span>` : ''}${docs.length > 1 ? `<em>${s('docs', docs.length)}</em>` : ''}</h5>
      <ul>${ev.map(x => `<li class="cx-ev">${icon('cal')}<div>${x.html}</div></li>`).join('')}${(full ? rows : rows.slice(0, 6)).map(rowHTML).join('')}</ul>
      ${full ? '' : `<button type="button" class="cx-link" data-cx="more:${d}">${s('more', rows.length - 6)}</button>`}</div>`;
  }).join('')}</div>${list.length > N.days ? `<button type="button" class="btn cx-wide" data-cx="days">${s('more_days')}</button>` : ''}`;
}
const srcLink = (x, label) => (x.private ? '' : `<a class="cx-src" href="${e(x.url)}" target="_blank" rel="noopener" title="${e(`${s('original')}: ${x.original}`)}">${label} ↗</a>`);
function srcLinks(g) {
  const open = g.filter(x => !x.private);
  return open.length > 1 ? `${s('srcs')} ${open.map((x, i) => srcLink(x, i + 1)).join(' ')}` : open.map(x => srcLink(x, s('src'))).join('');
}
const viewHTML = l => `<span class="cx-view">${stance(l.stance)}${e(tx(l, 'pos'))}</span>`;
function rowHTML(g) {
  const x = g[0], v = C.voices.find(y => y.id === x.voice), l = g.find(y => y.letter)?.letter, src = srcLinks(g);
  const b = l && l.stance !== 'private' ? bodyOf(x.body) : null;   // a letter: one button for the summary, which marks its places; anything else: the places
  const go = b ? [bodyBtn(b, l, s('b_sum', Object.keys(b.letters[0].at || {}).length))] : x.places.map(placeOf).filter(Boolean).slice(0, 3).map(placeBtn);
  return `<li>${icon(themeBy(x.theme).icon)}<div><span class="cx-name">${e(tx(x.name))}</span>${l ? viewHTML(l) : x.voice === 'official' ? `<span class="cx-view">${s('b_none')}</span>` : ''}
    <span class="cx-meta">${e(tx(v))}${x.late ? ` · ${s('late', A.fmtDate(x.written))}` : ''}${src ? ` · ${src}` : ''}</span>
    ${go.length ? `<span class="cx-places">${go.join('')}</span>` : ''}</div></li>`;
}
function events() {   // things that are not documents: moved deadlines and committee meetings that left this application out
  const out = [];
  A.D.updates.forEach(u => (u.changes?.fields || []).forEach(f => { if (s('dl')[f.field]) out.push({ when: u.fetched_at.slice(0, 10), html: s('dl_c', s('dl')[f.field], A.fmtDate(f.from), A.fmtDate(f.to)) }); }));
  (A.D.planning.committee?.meetings || []).forEach(m => { if (m.date < today && m.agenda_published && !m.mentions_application) out.push({ when: m.date, html: s('met') }); });
  return out;
}
function noteHTML() {
  const u = A.D.updates.find(x => x.note_pt || x.note_en); if (!u) return '';
  const txt = (A.lang() === 'pt' ? u.note_pt : u.note_en) || u.note_pt || u.note_en;
  return `<details class="cx-fold cx-note"><summary>${s('analyst', A.fmtDate(u.fetched_at))}</summary>${String(txt).split('\n').map(x => `<p>${e(x)}</p>`).join('')}</details>`;
}

/* ---------------- who answered, what people said ---------------- */
function bodiesHTML() {
  const all = answers(), n = k => all.filter(r => r.letter?.stance === k).length;
  const chips = [['', all.length], ...['against', 'changes', 'ok'].map(k => [k, n(k)])]
    .map(([k, c]) => `<button type="button" class="chip${N.stance === k ? ' active' : ''}" data-cx="stance:${k}" aria-pressed="${N.stance === k}"${c || N.stance === k ? '' : ' disabled'}>${k ? mark(k) + s('stance')[k] : s('b_all')} <small>${c}</small></button>`).join('');
  return `<h4 class="sec-title">${s('bodies')}</h4><p class="cx-p">${s('bodies_h')}</p>
    <div class="chips cx-stances" role="group" aria-label="${s('b_filter')}">${chips}</div>
    <div class="cx-bods">${listed().map(r => {
      const inner = `<span class="cx-bod-h"><b>${e(tx(r.body))}${r.body.id ? '' : ' ↗'}</b><time>${day(r.letter?.date || r.written, { day: 'numeric', month: 'short', year: 'numeric' })}</time></span>
        ${r.letter ? viewHTML(r.letter) : ''}${r.unread.length ? `<span class="cx-view">${r.letter ? s('b_unread', A.fmtDate(r.written)) : s('b_none')}</span>` : ''}`;
      return r.body.id ? `<button type="button" class="cx-bod" data-cx="body:${r.id}">${inner}</button>` : `<a class="cx-bod" href="${e(r.docs[0].url)}" target="_blank" rel="noopener">${inner}</a>`;   // a body the app does not know yet
    }).join('')}</div>`;
}
const listed = () => answers().filter(r => !N.stance || r.letter?.stance === N.stance);
const docRow = x => `<li><span>${e(tx(x.name))}${x.late ? ` <small>${s('late', A.fmtDate(x.written))}</small>` : ''}</span><time>${A.fmtDate(x.when)}</time>${srcLink(x, s('src'))}</li>`;

function peopleHTML() {
  const c = A.D.planning.comments, all = core.comments(A.D.planning, A.D.updates, 'all', today), ms = Object.keys(c.by_month).sort();
  const v = ms.map(m => ({ m, ...core.comments(A.D.planning, A.D.updates, m, today) }));
  const W = 340, top = 16, plot = 150, maxS = Math.max(1, ...v.map(x => x.support)), maxA = Math.max(1, ...v.map(x => x.against));
  const k = plot / (maxS + maxA), base = top + maxS * k, H = top + plot + 34, bw = 24, dx = W / v.length;
  // rounded only at the end that carries the value; a 2px gap keeps the two halves apart at the zero line
  const col = (x, h, dir, cls) => { if (h <= 0) return ''; const r = Math.min(4, h), y0 = base + dir, y1 = y0 + dir * h;
    return `<path class="${cls}" d="M${x} ${y0}V${y1 - dir * r}Q${x} ${y1} ${x + r} ${y1}H${x + bw - r}Q${x + bw} ${y1} ${x + bw} ${y1 - dir * r}V${y0}Z"/>`; };
  const svg = v.map((x, i) => { const cx = i * dx + dx / 2, name = A.fmtDate(x.m + '-15', { month: 'long', year: 'numeric' });
    return `<g class="cx-col" tabindex="0" role="img" aria-label="${e(`${name}: ${A.nf(x.against)} ${s('against').toLowerCase()}, ${A.nf(x.support)} ${s('support').toLowerCase()}`)}" data-i="${i}">
      <rect class="cx-hit" x="${i * dx}" y="0" width="${dx}" height="${H}"/>${col(cx - bw / 2, x.support * k, -1, 'cx-sup')}${col(cx - bw / 2, x.against * k, 1, 'cx-aga')}
      ${x.support === maxS ? `<text x="${cx}" y="${base - x.support * k - 5}">${A.nf(x.support)}</text>` : ''}${x.against === maxA ? `<text x="${cx}" y="${base + x.against * k + 13}">${A.nf(x.against)}</text>` : ''}
      <text class="cx-ax" x="${cx}" y="${H - 4}">${day(x.m + '-15', { month: 'short' })}</text></g>`; }).join('');
  return `<h4 class="sec-title">${s('people')}</h4>
    <div class="card cx-people"><p>${s('people_t', A.nf(all.total), A.nf(all.against), A.nf(all.support))}</p>
      <div class="cx-legend"><span><i class="cx-sup"></i>${s('support')}</span><span><i class="cx-aga"></i>${s('against')}</span></div>
      <div class="cx-chart"><svg viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${svg}</svg><div class="cx-tip" hidden></div></div>
      <details class="cx-fold cx-quiet"><summary>${s('table')}</summary><table class="unit-table"><thead><tr><th>${s('month')}</th><th class="num">${s('support')}</th><th class="num">${s('against')}</th></tr></thead>
        <tbody>${v.map(x => `<tr><td>${A.fmtDate(x.m + '-15', { month: 'long', year: 'numeric' })}</td><td class="num">${A.nf(x.support)}</td><td class="num">${A.nf(x.against)}</td></tr>`).join('')}</tbody></table>
        ${all.other ? `<p class="small muted">${s('people_o', A.nf(all.other))}</p>` : ''}</details></div>`;
}
function wireChart(root) {
  const box = $('.cx-chart', root), tip = $('.cx-tip', root); if (!box) return;
  const by = Object.keys(A.D.planning.comments.by_month).sort();
  const showTip = g => {
    const m = by[+g.dataset.i], c = core.comments(A.D.planning, A.D.updates, m, today), line = (cls, v, l) => { const d = document.createElement('div'); const i = document.createElement('i'); i.className = cls; const b = document.createElement('b'); b.textContent = A.nf(v); d.append(i, b, ' ' + l); return d; };
    const h = document.createElement('span'); h.textContent = A.fmtDate(m + '-15', { month: 'long', year: 'numeric' });
    tip.replaceChildren(h, line('cx-sup', c.support, s('support').toLowerCase()), line('cx-aga', c.against, s('against').toLowerCase()));
    tip.hidden = false; $$('.cx-col', box).forEach(x => x.classList.toggle('on', x === g));
    const r = box.getBoundingClientRect(), q = g.getBoundingClientRect(), x = q.left - r.left + q.width / 2, w = tip.offsetWidth;
    tip.style.left = Math.max(0, x > r.width / 2 ? x - w - q.width / 2 : x + q.width / 2) + 'px';
  };
  const hide = () => { tip.hidden = true; $$('.cx-col', box).forEach(x => x.classList.remove('on')); };
  $$('.cx-col', box).forEach(g => { g.addEventListener('pointerenter', () => showTip(g)); g.addEventListener('focus', () => showTip(g)); g.addEventListener('blur', hide); });
  box.addEventListener('pointerleave', hide);
}
const glossaryHTML = () => `<details class="cx-fold"><summary>${s('glossary')}</summary><p class="cx-p">${s('glossary_h')}</p>
  <div class="chips">${C.glossary.map((g, i) => `<button type="button" class="chip" data-cx="term:${i}">${e(g.term)}</button>`).join('')}</div></details>`;

/* ---------------- the original files, folded away at the end ---------------- */
function filesHTML() {
  const docs = A.D.planning.documents, a = A.D.planning.application, cats = [...new Set(docs.map(d => d.category))].sort();
  return `<details class="cx-fold cx-files"><summary>${s('files')}</summary><p class="cx-p">${s('files_h', A.nf(docs.length))}.</p>
    <div class="filter-row"><input type="search" id="doc-q" placeholder="${e(s('f_ph'))}" aria-label="${e(s('f_ph'))}" value="${e(N.q)}"><select id="doc-cat" aria-label="${e(s('f_cat'))}"><option value="">${s('f_cat')}</option>${cats.map(x => `<option${x === N.cat ? ' selected' : ''}>${e(x)}</option>`).join('')}</select></div>
    <div class="small muted" id="doc-count"></div><ul class="doc-list" id="doc-list"></ul>
    <div class="btn-row"><button type="button" class="btn" data-cx="files">${s('more', '')}</button><a class="btn" href="${e(a.files_url || a.url)}" target="_blank" rel="noopener">${s('f_all')} ↗</a></div></details>`;
}
function renderFiles() {
  const q = N.q.trim().toLowerCase(), list = A.D.planning.documents.filter(d => (!N.cat || d.category === N.cat) && (!q || d.title.toLowerCase().includes(q)));
  $('#doc-count').textContent = s('f_n', A.nf(Math.min(N.files, list.length)), A.nf(list.length));
  $('#doc-list').innerHTML = list.slice(0, N.files).map(d => `<li><span class="ext">${e((d.ext || '').toUpperCase())}</span>${core.isPrivate(d) ? `<span>${e(d.title)}</span>` : `<a href="${e(d.url)}" target="_blank" rel="noopener">${e(d.title)}</a>`}<span class="date">${A.fmtDate(d.published)}</span></li>`).join('');
  const b = $('[data-cx="files"]'), left = list.length - N.files;
  b.classList.toggle('hidden', left <= 0); b.textContent = s('more', Math.min(50, left));
}

/* ---------------- the tab ---------------- */
function render() {
  const root = $('#tab-updates');
  root.innerHTML = `${heroHTML()}<section id="cx-journey">${journeyHTML()}</section><section id="cx-news">${newsHTML()}</section>${noteHTML() ? `<section>${noteHTML()}</section>` : ''}
    <section id="cx-bodies">${bodiesHTML()}</section><section id="cx-people">${peopleHTML()}</section><section>${glossaryHTML()}${filesHTML()}</section>`;
  wireChart(root); renderFiles();
  $('#doc-q').addEventListener('input', ev => { N.q = ev.target.value; N.files = 25; renderFiles(); });
  $('#doc-cat').addEventListener('change', ev => { N.cat = ev.target.value; N.files = 25; renderFiles(); });
  renderNow(); badge();
}
// redraw one section and leave the keyboard where it was
function redraw(id, html) {
  const el = $(id), k = el.contains(document.activeElement) ? document.activeElement.dataset.cx : null;
  el.innerHTML = html;
  if (k !== null) $(`[data-cx="${k}"]`, el)?.focus({ preventScroll: true });
}
const news = () => { redraw('#cx-news', newsHTML()); buildPins(); };
function jump(el) { el?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }); }
function badge() {
  const at = A.D.updates[0]?.fetched_at, b = $('#upd-badge');
  b.textContent = s('new_'); b.classList.toggle('hidden', !at || at <= A.store.get('rp-seen-update', ''));
}

/* ---------------- pins ---------------- */
const guided = () => T.on || !!bodyAt?.places.length;   // the pins are the ones the story or a letter talks about
const big = () => tabName === 'updates' || guided();
function pinDocs(p) {
  const docs = items.filter(x => x.places.includes(p.id));
  return tabName === 'updates' && !guided() ? docs.filter(x => inP(x) && (!N.voice || x.voice === N.voice)) : docs;
}
function shownPlaces() {
  if (bodyAt?.places.length) return bodyAt.places;
  if (T.on) return (T.steps[T.i].places || []).map(placeOf);
  return core.places.filter(p => tabName !== 'updates' || !N.theme || p.theme === N.theme);
}
function buildPins() {
  pins.clearLayers();
  const L_ = big(), G = guided(), fresh = CouncilCore.addDays(today, -7), list = shownPlaces(), lons = list.flatMap(ptsOf).map(ll => ll[1]);
  const names = G && !A.phone() && (!bodyAt || innerWidth >= 1180);   // beside an open card a laptop has no room for them
  const toLeft = p => p.lon > (Math.min(...lons) + Math.max(...lons)) / 2;   // they point inwards, so that the edge of the map cuts none
  list.forEach(p => {
    const docs = pinDocs(p), sel = placeAt === p.id, isNew = !G && docs.some(x => x.when > fresh), w = L_ || sel ? 36 : 26;
    const m = L.marker([p.lat, p.lon], { zIndexOffset: sel ? 3000 : docs.length ? 2000 : 1500, riseOnHover: true, icon: L.divIcon({ className: 'cx-pin-w', iconSize: [w, w], iconAnchor: [w / 2, w + 6],
      html: `<div class="cx-pin${L_ || sel ? '' : ' sm'}${sel ? ' sel' : ''}${docs.length ? '' : ' mute'}${isNew ? ' new' : ''}">${icon(p.icon)}${L_ && !G && docs.length > 1 ? `<b>${docs.length}</b>` : ''}</div>` }) });
    m.bindTooltip(names ? e(tx(p, 'tag')) : `<b>${e(tx(p))}</b><br>${s('docs', docs.length)}${isNew ? ` · ${s('week')}` : ''}`, names ? { permanent: true, direction: toLeft(p) ? 'left' : 'right', offset: [toLeft(p) ? -16 : 16, -w / 2 - 6], className: 'cx-label' } : { direction: 'top', offset: [0, -w - 6], className: 'home-tip' });
    m.on('click', ev => { L.DomEvent.stopPropagation(ev); A.select('u', p.id, { fly: true }); });
    m.addTo(pins);
    m.getElement()?.setAttribute('aria-label', s('pin', tx(p), docs.length));
  });
}
const ptsOf = p => [[p.lat, p.lon], ...(p.also || [])];
function fitPlaces(list, o = {}) {   // a place far from the site is left out of a group view, or the rest would shrink to nothing
  if (list.length > 1) list = list.filter(p => !p.far);
  if (list.length) A.fitView(L.latLngBounds(list.flatMap(ptsOf)), { maxZoom: list.length === 1 ? 17 : 17.5, pins: list.map(p => [p.lat, p.lon]), ...o });
}

const drawRings = p => (p.also || []).forEach(ll => L.circleMarker(ll, { radius: 11, color: '#0f172a', weight: 2.5, fill: false, dashArray: '4 4', interactive: false }).addTo(rings));   // its other spots

/* ---------------- the card of a place (app.js: select('u', id)) ---------------- */
function show(id, o = {}) {
  const p = placeOf(id); if (!p && !bodyOf(id)) return false;
  if (T.playing) { playStory(false); drawStory(); }   // someone stopped to read
  placeAt = p ? id : null; bodyAt = null; rings.clearLayers();
  if (!A.map.hasLayer(pins)) $('#ly-council').click();   // the card of a hidden pin turns the layer back on
  return p ? showPlace(p, o) : showBody(id, o);
}
function showPlace(p, { fly }) {
  const id = p.id, said = answers().filter(r => r.letter?.at?.[id]);
  const t = themeBy(p.theme), docs = items.filter(x => x.places.includes(id)), groups = new Map();
  docs.forEach(x => { const k = x.name.pt + x.when; (groups.get(k) || groups.set(k, []).get(k)).push(x); });
  const list = shownPlaces().includes(p) ? shownPlaces() : core.places, next = list[(list.indexOf(p) + 1) % list.length];
  A.openDetail(tx(p), `<span class="pill ghost">${icon(t.icon)}${e(tx(t))}</span><span class="pill ghost">${s('prec')[p.precision]}</span>`, `
    <p class="cx-lead">${gloss(tx(p, 'what'))}</p>
    <div class="cx-why"><div class="cx-why-h"><b>${s('why')}</b></div><p>${gloss(tx(p, 'why'))}</p></div>
    ${id === 'wheelchair' ? `<button type="button" class="btn cx-wide" data-cx="wheel">${s('p_wheel')}</button>` : id === 'block-f' ? `<button type="button" class="btn cx-wide" data-cx="block:blk:F">${s('p_block')}</button>` : ''}
    ${said.length ? `<h4 class="sec-title cx-t">${s('p_said')}</h4><ul class="cx-said">${said.map(r => `<li><button type="button" class="cx-link" data-cx="body:${r.id}">${e(tx(r.body))}</button><p>${gloss(tx(r.letter.at[id]))}</p></li>`).join('')}</ul>` : ''}
    <h4 class="sec-title cx-t">${s('p_docs')}</h4>
    <ul class="cx-docs">${[...groups.values()].map(g => (g.length === 1 ? docRow(g[0]) : `<li><span>${e(tx(g[0].name))}</span><time>${A.fmtDate(g[0].when)}</time><span class="cx-srcs">${g.map((x, i) => srcLink(x, i + 1)).join(' ')}</span></li>`)).join('')}</ul>
    <div class="btn-row">${next && next !== p ? `<button type="button" class="btn" data-cx="place:${next.id}">${s('p_next')}: ${e(tx(next))}</button>` : ''}<button type="button" class="btn" data-copy>${s('copy')}</button></div>`);
  drawRings(p);
  buildPins();
  if (fly) fitPlaces([p], { maxZoom: p.precision === 'area' ? 15.5 : p.precision === 'approx' ? 16 : 17 });
  return true;
}
// the card of an official body: what it thinks, what it asks for, and only its places on the map
function showBody(id, { fly }) {
  const r = answers().find(x => x.id === id); if (!r) return false;
  const l = r.letter, list = (listed().some(x => x.id === id) ? listed() : answers()).filter(x => x.body.id), next = list[(list.findIndex(x => x.id === id) + 1) % list.length];
  const letters = [...new Set(r.docs.map(d => d.letter).filter(Boolean))], open = l && l.stance !== 'private';
  bodyAt = { id, places: Object.keys(l?.at || {}).map(placeOf).filter(Boolean) };
  const read = x => r.docs.filter(d => d.letter === x).slice(0, 1).map(d => srcLink(d, s('b_read'))).join('');
  A.openDetail(tx(r.body), l ? `<span class="pill ghost">${stance(l.stance)}</span><span class="pill ghost">${day(l.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>` : '', `
    <p class="cx-p">${gloss(tx(r.body, 'what'))}</p>
    ${l ? `<p class="cx-pos">${gloss(tx(l, 'pos'))}</p>${l.say_pt ? `<p class="cx-lead">${gloss(tx(l, 'say'))}</p>` : ''}` : ''}
    ${r.unread.length ? `<ul class="cx-docs">${r.unread.map(docRow).join('')}</ul><p class="cx-p">${l ? s('b_unread', A.fmtDate(r.written)) : s('b_none')}</p>` : ''}
    ${l?.asks_pt ? `<h4 class="sec-title cx-t">${s('b_asks')}</h4><ul class="cx-asks">${tx(l, 'asks').map(x => `<li>${gloss(x)}</li>`).join('')}</ul>` : ''}
    ${l?.note_pt ? `<div class="cx-why"><p>${gloss(tx(l, 'note'))}</p></div>` : ''}
    ${bodyAt.places.length ? `<h4 class="sec-title cx-t">${s('b_map')}</h4><div class="cx-places">${bodyAt.places.map(placeBtn).join('')}</div>` : ''}
    ${open ? `<h4 class="sec-title cx-t">${s('b_letters', letters.length)}</h4><ol class="cx-letters">${letters.map(x => `<li><div><time>${day(x.date, { day: 'numeric', month: 'long', year: 'numeric' })}</time>${read(x)}</div>${letters.length > 1 ? `<p>${stance(x.stance)}${x === l ? '' : gloss(`${tx(x, 'pos')} ${tx(x, 'say')}`)}</p>` : ''}</li>`).join('')}</ol><p class="cx-p muted">${s('b_how')}</p>` : ''}
    <div class="btn-row">${next && next.id !== id ? `<button type="button" class="btn" data-cx="body:${next.id}">${s('b_next')}: ${e(tx(next.body))}</button>` : ''}<button type="button" class="btn" data-copy>${s('copy')}</button></div>`);
  bodyAt.places.forEach(drawRings); buildPins();
  if (fly && bodyAt.places.length) fitPlaces(bodyAt.places, { maxZoom: 17, bottom: T.on && !A.phone() ? storyHeight() + 24 : 0 });
  return true;
}
function hide() {
  if (placeAt === null && !bodyAt) return;
  placeAt = bodyAt = null; rings.clearLayers(); buildPins();
  if (T.on && !T.moving) stepView();   // a card opened from the story closes back to the step it came from
}

/* ---------------- the guided story ---------------- */
const T = { on: false, i: 0, playing: false, timer: 0, steps: [], el: null };
function storySteps() {
  const last = C.story[C.story.length - 1].date, later = items.filter(x => x.when > last), n = now(), m = core.nextMeeting(A.D.planning, today), out = [...C.story];
  if (later.length) {
    const names = [...new Set(later.map(x => tx(x.name)))].slice(0, 3);
    out.push({ date: later[0].when, title: s('s_since'), text: s('s_since_t', later.length, names.length > 1 ? names.slice(0, -1).join(', ') + s('and') + names[names.length - 1] : names[0]), places: [...new Set(later.flatMap(x => x.places))] });
  }
  out.push({ date: today, title: `${s('s_now')}: ${lower(n.title)}`, text: `${n.lead}${m ? ` ${s('s_' + agendaIs(m), day(m.date, { day: 'numeric', month: 'long' }))}` : ''}`, view: 'all', phases: true });
  return out;
}
function openStory(i = 0) {
  A.closeSun(); A.closeDetail();
  T.on = true; T.i = i; T.steps = storySteps();
  document.body.classList.add('cx-story-on');
  // phone: a full-height sheet hides the foot of the map, and the story with it (<body> follows the sheet a moment later; the story is measured now)
  $('#sidebar').classList.remove('expanded'); document.body.classList.remove('sheet-expanded');
  if (!A.map.hasLayer(pins)) $('#ly-council').click();
  if (!T.el) {
    const corner = L.DomUtil.create('div', 'leaflet-bottom cx-corner', $('.leaflet-control-container', A.map.getContainer()));
    T.el = L.DomUtil.create('div', 'cx-story', corner); T.el.setAttribute('role', 'region');
    L.DomEvent.disableClickPropagation(T.el); L.DomEvent.disableScrollPropagation(T.el);
  }
  T.el.parentElement.classList.remove('hidden');
  goStep(i, true);
}
function closeStory() {
  if (!T.on) return;
  T.on = false; playStory(false);
  document.body.classList.remove('cx-story-on');
  T.el.parentElement.classList.add('hidden');
  A.emphasis(false); A.setDim(tabName === 'updates'); buildPins();
}
function storyHTML() {
  const x = T.steps[T.i], n = T.steps.length, month = /^\d{4}-\d{2}$/.test(x.date), c = month ? core.comments(A.D.planning, A.D.updates, x.date, today) : null;
  const when = month ? A.fmtDate(x.date + '-15', { month: 'long', year: 'numeric' }) : day(x.date, { day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="cx-s-h"><span>${when}</span><span class="cx-s-n">${T.i + 1}/${n}</span><button type="button" class="icon-btn" data-cx="s:close" aria-label="${s('s_close')}">${icon('close')}</button></div>
    <div aria-live="polite"><h3>${e(x.title || tx(x))}</h3><p>${gloss(x.text || tx(x, 'text'))}</p></div>
    ${c ? `<div class="cx-split" aria-hidden="true"><i class="cx-aga" style="flex:${c.against}"></i><i class="cx-sup" style="flex:${c.support}"></i></div><div class="cx-legend"><span><i class="cx-aga"></i>${A.nf(c.against)} ${s('against').toLowerCase()}</span><span><i class="cx-sup"></i>${A.nf(c.support)} ${s('support').toLowerCase()}</span></div>` : ''}
    ${x.letters ? `<div class="cx-places">${x.letters.map(id => { const l = core.letters.get(id); return bodyBtn(core.bodies.find(b => b.letters?.includes(l)), l); }).join('')}</div>` : ''}
    <div class="cx-s-nav"><button type="button" class="icon-btn" data-cx="s:play" aria-label="${s(T.playing ? 's_pause' : 's_play')}" title="${s(T.playing ? 's_pause' : 's_play')}">${icon(T.playing ? 'pause' : 'play')}</button>
      <div class="cx-dots">${T.steps.map((y, i) => `<button type="button" data-cx="s:${i}" aria-label="${i + 1}. ${e(y.title || tx(y))}"${i === T.i ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <button type="button" class="btn" data-cx="s:prev"${T.i ? '' : ' disabled'}>${s('s_prev')}</button><button type="button" class="btn primary" data-cx="s:next">${s(T.i < n - 1 ? 's_next' : 's_end')}</button></div>`;
}
function drawStory() {
  const k = T.el.contains(document.activeElement) ? document.activeElement.dataset.cx : null;
  T.el.setAttribute('aria-label', s('s_label')); T.el.innerHTML = storyHTML();
  if (k) ($(`[data-cx="${k}"]:not([disabled])`, T.el) || $('[data-cx="s:next"]', T.el)).focus({ preventScroll: true });
}
function goStep(i, first) {
  if (i >= T.steps.length) return closeStory();
  T.i = Math.max(0, i);
  const x = T.steps[T.i];
  T.moving = true; if ($('#detail').classList.contains('open')) A.closeDetail(); T.moving = false;
  drawStory(); buildPins();
  A.emphasis(!!x.phases); A.setDim(!x.homes);
  stepView(first);
  if (T.playing) playStory(true);
}
// the height the story has at its full width: while the drawer closes (.22s) it is still narrow, and so taller
function storyHeight() {
  const corner = T.el.parentElement.style; corner.transition = 'none';
  const h = T.el.offsetHeight; corner.transition = '';
  return h;
}
function stepView(first) {
  const x = T.steps[T.i], o = { bottom: storyHeight() + 24, fly: !first || !still() }, ps = (x.places || []).map(placeOf);
  if (ps.length) fitPlaces(ps, { ...o, maxZoom: 16.5 }); else A.fitView(x.view === 'phase1' ? A.D.phase1Bounds : A.D.allBounds, o);
}
function playStory(on) {
  clearTimeout(T.timer); T.playing = on;
  if (on) T.timer = setTimeout(() => { if (T.i < T.steps.length - 1) goStep(T.i + 1); else { playStory(false); drawStory(); } }, 5000 + (T.steps[T.i].text || tx(T.steps[T.i], 'text')).length * 40);
}

/* ---------------- wiring ---------------- */
const act = {
  story() { openStory(); },
  news() { A.switchTab('updates'); jump($('#cx-news')); },
  jump(k) {
    if (k === 'committee') { stepAt = C.steps.findIndex(x => x.id === 'committee'); redraw('#cx-journey', journeyHTML()); jump($('#cx-journey')); }
    else if (k === 'people') jump($('#cx-people'));
    else if (k === 'bodies') { if (N.stance) act.stance(''); jump($('#cx-bodies')); }
    else { N.period = '7'; N.theme = N.voice = ''; news(); jump($('#cx-news')); }
  },
  step(i) { stepAt = +i; redraw('#cx-journey', journeyHTML()); },
  period(k) { if (N.period === k && k.length > 3) k = lastPeriod || '30'; else lastPeriod = N.period.length > 3 && N.period !== 'all' ? lastPeriod : N.period; N.period = k; N.days = 8; news(); },
  voice(k) { N.voice = k; N.days = 8; news(); },
  theme(k) {
    N.theme = N.theme === k ? '' : k; N.days = 8; news();
    if (N.theme && !$('#sidebar').classList.contains('expanded')) fitPlaces(shownPlaces().filter(p => pinDocs(p).length));
  },
  stance(k) { N.stance = k; redraw('#cx-bodies', bodiesHTML()); },
  place(id) { A.select('u', id, { fly: true }); },
  body(id) { A.select('u', id, { fly: true }); },
  term(i, btn) { showTerm(+i, btn); },
  more(d) { N.open.add(d); redraw('#cx-news', newsHTML()); },
  days() { N.days += 15; redraw('#cx-news', newsHTML()); },
  files() { N.files += 50; renderFiles(); },
  wheel() { A.onlyWheelchair(); },
  block(id) { A.select('b', id, { fly: true }); },
  s(k) {
    if (k === 'close') return closeStory();
    if (k === 'play') { playStory(!T.playing); return drawStory(); }
    if (T.playing) playStory(false);
    goStep(k === 'prev' ? T.i - 1 : k === 'next' ? T.i + 1 : +k);
  },
};
function init(api) {
  A = api; C = A.D.council; core = CouncilCore.create(C); today = CouncilCore.iso(new Date()); items = core.feed(A.D.planning, A.D.updates);
  initTerms();
  rings = L.layerGroup().addTo(A.map); pins = L.layerGroup().addTo(A.map);
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-cx]');
    if (gpop && !gpop.contains(ev.target)) hideTerm();
    if (!b || b.disabled) return;
    const [, k, v] = /^(\w+):?(.*)$/.exec(b.dataset.cx);
    act[k]?.(v, b);
  });
  document.addEventListener('scroll', hideTerm, { capture: true, passive: true });
  // before app.js sees the key: Escape closes the explanation or the story first; the arrows turn its pages
  window.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && gpop) { hideTerm(); ev.stopImmediatePropagation(); return; }
    if (!T.on || $('#lightbox').classList.contains('open') || ev.target.matches('input, select, textarea')) return;
    if (ev.key === 'Escape' && !$('#detail').classList.contains('open')) { closeStory(); ev.stopImmediatePropagation(); }
    else if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && !A.map.getContainer().matches(':focus')) act.s(ev.key === 'ArrowRight' ? 'next' : 'prev');
  }, true);
  buildPins();
}
function onTab(name) {
  tabName = name;
  if (name === 'updates' && A.D.updates[0]) { A.store.set('rp-seen-update', A.D.updates[0].fetched_at); badge(); }
  if (!T.on) { A.setDim(name === 'updates'); buildPins(); }
}
function onLang() { hideTerm(); render(); buildPins(); if (T.on) { T.steps = storySteps(); drawStory(); } }

window.Council = {
  init, onTab, onLang, show, hide, openStory, closeStory, has: id => !!placeOf(id) || !!bodyOf(id), storyOn: () => T.on,
  layer: on => { if (on) { pins.addTo(A.map); rings.addTo(A.map); } else { A.map.removeLayer(pins); A.map.removeLayer(rings); } },
};
})();
