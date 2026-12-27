/* Turns the Council register (data/planning.json, data/updates.json) into something readable, with the rules in
   data/council.json: theme, who is speaking, places on the map and a plain name for every document.
   No DOM and no map here. UMD: window.CouncilCore in browsers, module.exports in Node (scripts/test_council.mjs). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CouncilCore = factory();
})(typeof self !== 'undefined' ? self : this, () => {
'use strict';

const DAY = 864e5;
const LATE_DAYS = 7;   // a document that shows up on the register this long after its own date is worth pointing out
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const addDays = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / DAY);

function create(content) {
  const rx = s => new RegExp(s, 'i');
  const themes = content.themes.map(t => ({ ...t, rx: rx(t.match) }));
  const places = content.places.map(p => ({ ...p, rx: rx(p.match) }));
  const titles = content.titles.map(([m, pt, en]) => ({ rx: rx(m), pt, en }));
  const bodies = content.bodies.map(b => ({ ...b, rx: rx(b.match) }));
  const voiceOf = new Map(content.voices.flatMap(v => v.categories.map(c => [c, v.id])));

  // readable name: the first rule that matches, with its groups filled in and the revision number kept
  function plain(title) {
    for (const r of titles) {
      const m = r.rx.exec(title);
      if (!m) continue;
      const fill = s => s.replace(/\$(\d)/g, (_, i) => (m[+i] || '').trim());
      const rev = /\brev\.? ?(\d{1,2})\b/i.exec(title);
      return { pt: fill(r.pt) + (rev ? `, revisão ${rev[1]}` : ''), en: fill(r.en) + (rev ? `, revision ${rev[1]}` : ''), known: true };
    }
    return { pt: title, en: title, known: false };
  }
  const themeOf = title => themes.find(t => t.rx.test(title)).id;
  const placesOf = title => places.filter(p => p.rx.test(title)).map(p => p.id);

  /* Every document, newest first. `when` is the day it became visible on the register: normally its publication
     date, but the daily check sometimes finds a document long after the date the register gives it. */
  function feed(planning, updates) {
    const seen = new Map();
    for (const u of updates) for (const d of u.changes?.new_documents || []) {
      const day = u.fetched_at.slice(0, 10), was = seen.get(d.id);
      if (!was || day < was) seen.set(d.id, day);
    }
    return planning.documents.map(d => {
      const s = seen.get(d.id), found = s && daysBetween(d.published, s) > LATE_DAYS;
      const when = found ? s : d.published, written = d.date || d.published;
      return {
        id: d.id, url: d.url, ext: d.ext, original: d.title, category: d.category, name: plain(d.title),
        theme: themeOf(d.title), voice: voiceOf.get(d.category) || 'developer', places: placesOf(d.title),
        when, written, late: daysBetween(written, when) > LATE_DAYS,
      };
    }).sort((a, b) => b.when.localeCompare(a.when) || b.written.localeCompare(a.written) || a.original.localeCompare(b.original));
  }

  /* What the public said in a period. Whole months come from the register's own dates; "last n days" adds up the
     daily differences, which is all there is at that resolution (null before the daily checks began). */
  function comments(planning, updates, period, today) {
    const c = planning.comments;
    const pack = s => { const against = s.Object || 0, support = s.Support || 0, total = Object.values(s).reduce((a, b) => a + b, 0); return { total, against, support, other: total - against - support }; };
    if (period === 'all') return pack(c.by_stance);
    if (/^\d{4}-\d{2}$/.test(period)) return pack(c.by_month[period] || {});
    const from = addDays(today, -Number(period)), first = updates[updates.length - 1]?.fetched_at.slice(0, 10);
    if (!first || from < first) return null;
    const sum = {};
    for (const u of updates) {
      if (u.fetched_at.slice(0, 10) <= from) continue;
      for (const [k, n] of Object.entries(u.changes?.stance_delta || {})) sum[k] = (sum[k] || 0) + n;
    }
    return pack(sum);
  }
  function inPeriod(day, period, today) {
    if (period === 'all') return true;
    if (/^\d{4}-\d{2}$/.test(period)) return day.startsWith(period);
    return day > addDays(today, -Number(period));
  }

  /* Where the application stands: each step is done, now or next. */
  function journey(planning, today) {
    const a = planning.application, past = d => !!d && d < today;
    const now = a.decision ? 'build' : past(a.committee_date) ? 'mayor' : past(a.consultation_deadline) || !a.consultation_deadline ? 'assessment' : 'consultation';
    const dates = { received: a.received_date, validated: a.valid_date, consultation: a.consultation_deadline, committee: a.committee_date, decision: a.decision_date };
    const at = content.steps.findIndex(s => s.id === now);
    return content.steps.map((s, i) => ({ id: s.id, date: dates[s.id] || null, state: i < at ? 'done' : i > at ? 'next' : a.decision ? 'next' : 'now' }));
  }
  const nextMeeting = (planning, today) => (planning.committee?.meetings || []).filter(m => m.date >= today).sort((x, y) => x.date.localeCompare(y.date))[0] || null;

  /* Official bodies that have answered, most recent first. */
  function responses(items) {
    const out = bodies.map(b => ({ body: b, docs: items.filter(x => x.voice === 'official' && b.rx.test(x.original)) })).filter(x => x.docs.length);
    const known = new Set(out.flatMap(x => x.docs.map(d => d.id)));
    for (const d of items) if (d.voice === 'official' && !known.has(d.id)) out.push({ body: { pt: d.original, en: d.original, what_pt: '', what_en: '' }, docs: [d] });
    const last = x => x.docs.reduce((m, d) => (d.written > m ? d.written : m), '');
    return out.sort((x, y) => last(y).localeCompare(last(x)));
  }

  return { themes, places, plain, themeOf, placesOf, feed, comments, inPeriod, journey, nextMeeting, responses };
}

return { create, iso, addDays, daysBetween };
});
