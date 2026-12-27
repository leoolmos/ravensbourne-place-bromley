// Checks data/council.json against the current register data: rules compile, texts exist in both languages, every place
// and official body still matches a document, every summary belongs to a letter on the register, and recent documents get
// a theme and a readable name. Letters nobody has summarised yet are listed, but do not fail the test.
// Usage: node scripts/test_council.mjs [--list]   (--list prints how each recent document is shown)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = p => JSON.parse(readFileSync(join(root, p), 'utf8'));
const Core = createRequire(import.meta.url)(join(root, 'assets/council-core.js'));
const content = json('data/council.json'), planning = json('data/planning.json'), updates = json('data/updates.json');

let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${msg}`); };

const core = Core.create(content);   // throws on a broken regular expression
const items = core.feed(planning, updates), today = planning.fetched_at.slice(0, 10);

const missing = [];
const both = (o, where, keys) => keys.forEach(k => ['pt', 'en'].forEach(l => { const f = k ? `${k}_${l}` : l; if (!o[f]) missing.push(`${where}.${f}`); }));
content.voices.forEach(v => both(v, v.id, ['', 'hint']));
content.themes.forEach(t => both(t, t.id, ['', 'why']));
content.places.forEach(p => both(p, p.id, ['', 'tag', 'what', 'why']));
content.steps.forEach(s => both(s, s.id, ['', 'what']));
content.story.forEach(s => both(s, s.date, ['', 'text']));
content.bodies.forEach(b => both(b, b.id, ['', 'what']));
const letters = content.bodies.flatMap(b => (b.letters || []).map(l => ({ b, l, at: `${b.id} ${l.date}` })));
letters.forEach(({ l, at }) => {
  both(l, at, l.stance === 'private' ? ['pos'] : ['pos', 'say', ...(l.asks_pt || l.asks_en ? ['asks'] : []), ...(l.note_pt || l.note_en ? ['note'] : [])]);
  Object.entries(l.at || {}).forEach(([p, x]) => both(x, `${at} @${p}`, ['']));
});
content.glossary.forEach(g => both(g, g.term, ['']));
check(!missing.length, `texts in both languages ${missing.join(', ')}`);

check(items.length === planning.documents.length, `${items.length} documents in the feed`);
const empty = content.places.filter(p => !items.some(d => d.places.includes(p.id))).map(p => p.id);
check(!empty.length, `every place has documents ${empty.join(', ')}`);
const wrong = content.places.filter(p => !content.themes.some(t => t.id === p.theme)).map(p => p.id);
check(!wrong.length, `every place has a known theme ${wrong.join(', ')}`);
const ids = new Set(content.places.map(p => p.id)), lost = content.story.flatMap(s => s.places || []).filter(p => !ids.has(p));
check(!lost.length, `the story only mentions known places ${lost.join(', ')}`);

const responses = core.responses(items), silent = content.bodies.filter(b => !responses.some(r => r.id === b.id)).map(b => b.id);
check(!silent.length, `every official body has a response ${silent.join(', ')}`);
const bodyIds = content.bodies.map(b => b.id), clash = bodyIds.filter((id, i) => !id || bodyIds.indexOf(id) !== i || ids.has(id));
check(!clash.length, `every official body has a link of its own ${clash.join(', ')}`);   // #u=<id> is shared with the places
const doc = new Map(items.map(d => [d.id, d])), odd = [];
letters.forEach(({ b, l, at }) => {
  l.docs.forEach(id => { if (doc.get(id)?.body !== b.id) odd.push(`${at}: ${id} is not a letter from this body on the register`); });
  if (!['against', 'changes', 'ok', 'private'].includes(l.stance)) odd.push(`${at}: stance ${l.stance}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.date) || l.date > today) odd.push(`${at}: date`);
  if ((l.asks_pt || []).length !== (l.asks_en || []).length) odd.push(`${at}: the two languages ask for different things`);
  Object.keys(l.at || {}).filter(p => !ids.has(p)).forEach(p => odd.push(`${at}: unknown place ${p}`));
});
content.bodies.forEach(b => (b.letters || []).forEach((l, i, a) => { if (i && a[i - 1].date < l.date) odd.push(`${b.id}: letters are not newest first`); }));
const twice = letters.flatMap(x => x.l.docs).filter((id, i, a) => a.indexOf(id) !== i);
check(!odd.length && !twice.length, `${letters.length} letters have a summary that fits the register ${[...odd, ...twice].join('; ')}`);
const leaks = letters.filter(({ l }) => l.stance === 'private' && Object.keys(l).some(k => !['docs', 'date', 'stance', 'pos_pt', 'pos_en'].includes(k))).map(x => x.at);
const open = items.filter(d => d.private && (d.places.length || !core.isPrivate({ ...d, title: d.original, id: 'a newer letter' }))).map(d => d.original);
check(!leaks.length && !open.length, `private letters show no details, no place and no link ${[...leaks, ...open].join(', ')}`);
const known = new Set(letters.flatMap(x => x.l.docs)), stray = content.story.flatMap(s => s.letters || []).filter(id => !known.has(id));
check(!stray.length, `the story only quotes letters with a summary ${stray.join(', ')}`);
const unread = responses.flatMap(r => r.unread);
console.log(unread.length ? `  note ${unread.length} official letter${unread.length === 1 ? '' : 's'} without a summary` : '  ok   no official letter is waiting for a summary');
unread.forEach(d => console.log(`         ${d.when}  ${d.id}  ${d.original}`));

const recent = items.filter(d => d.when >= '2026-09-01'), raw = recent.filter(d => !d.name.known);
check(raw.length <= recent.length * .1, `${recent.length - raw.length} of ${recent.length} documents since September have a readable name`);
raw.forEach(d => console.log(`         no name rule: ${d.original}`));
const c = core.comments(planning, updates, 'all', today);
check(c.total === planning.comments.total && c.against + c.support + c.other === c.total, `comments add up to ${c.total}`);
check(core.journey(planning, today).filter(s => s.state === 'now').length === (planning.application.decision ? 0 : 1), 'one current step');

if (process.argv.includes('--list')) for (const d of recent) console.log(`${d.when}${d.late ? '*' : ' '} ${d.theme.padEnd(9)} ${d.voice.padEnd(9)} ${d.name.pt}${d.places.length ? `  @${d.places}` : ''}\n${' '.repeat(32)}${d.original}`);
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
