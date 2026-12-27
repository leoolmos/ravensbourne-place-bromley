// Checks data/council.json against the current register data: rules compile, texts exist in both languages, every place
// and official body still matches a document, and recent documents get a theme and a readable name.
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
content.places.forEach(p => both(p, p.id, ['', 'what', 'why']));
content.steps.forEach(s => both(s, s.id, ['', 'what']));
content.story.forEach(s => both(s, s.date, ['', 'text']));
content.bodies.forEach(b => both(b, b.pt, ['', 'what']));
content.glossary.forEach(g => both(g, g.term, ['']));
check(!missing.length, `texts in both languages ${missing.join(', ')}`);

check(items.length === planning.documents.length, `${items.length} documents in the feed`);
const empty = content.places.filter(p => !items.some(d => d.places.includes(p.id))).map(p => p.id);
check(!empty.length, `every place has documents ${empty.join(', ')}`);
const wrong = content.places.filter(p => !content.themes.some(t => t.id === p.theme)).map(p => p.id);
check(!wrong.length, `every place has a known theme ${wrong.join(', ')}`);
const ids = new Set(content.places.map(p => p.id)), lost = content.story.flatMap(s => s.places || []).filter(p => !ids.has(p));
check(!lost.length, `the story only mentions known places ${lost.join(', ')}`);
const silent = content.bodies.filter(b => !core.responses(items).some(r => r.body.pt === b.pt)).map(b => b.pt);
check(!silent.length, `every official body has a response ${silent.join(', ')}`);

const recent = items.filter(d => d.when >= '2026-09-01'), raw = recent.filter(d => !d.name.known);
check(raw.length <= recent.length * .1, `${recent.length - raw.length} of ${recent.length} documents since September have a readable name`);
raw.forEach(d => console.log(`         no name rule: ${d.original}`));
const c = core.comments(planning, updates, 'all', today);
check(c.total === planning.comments.total && c.against + c.support + c.other === c.total, `comments add up to ${c.total}`);
check(core.journey(planning, today).filter(s => s.state === 'now').length === (planning.application.decision ? 0 : 1), 'one current step');

if (process.argv.includes('--list')) for (const d of recent) console.log(`${d.when}${d.late ? '*' : ' '} ${d.theme.padEnd(9)} ${d.voice.padEnd(9)} ${d.name.pt}${d.places.length ? `  @${d.places}` : ''}\n${' '.repeat(32)}${d.original}`);
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
