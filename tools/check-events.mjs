// Checks data/events.json for mistakes before it goes live.
// Run it with:  node tools/check-events.mjs
// GitHub runs it automatically for every change (see .github/workflows/check-events.yml).
import { readFileSync } from 'node:fs';

const GENRES = ['techno', 'house', 'dnb', 'hardtechno', 'trance', 'bass', 'other'];
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const file = new URL('../data/events.json', import.meta.url);

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error('✖ data/events.json is not valid JSON:\n  ' + err.message);
  process.exit(1);
}

const problems = [];
const ids = new Set();
if (!Array.isArray(data.events)) problems.push('"events" must be a list');
if (data.updated && !DATE.test(data.updated)) problems.push('"updated" must look like 2026-12-31');

(data.events || []).forEach((e, i) => {
  const where = `event #${i + 1} (${e.id || e.name || 'no id'})`;
  const need = (key) => { if (e[key] === undefined || e[key] === '') problems.push(`${where}: "${key}" is missing`); };
  ['id', 'name', 'start', 'city', 'venue', 'genres'].forEach(need);
  if (e.id && ids.has(e.id)) problems.push(`${where}: id is used twice`);
  if (e.id) ids.add(e.id);
  if (e.id && !/^[a-z0-9-]+$/.test(e.id)) problems.push(`${where}: id may only use a-z, 0-9 and -`);
  if (e.start && !DATE_TIME.test(e.start)) problems.push(`${where}: "start" must look like 2026-12-31T23:00`);
  if (e.end && !DATE_TIME.test(e.end)) problems.push(`${where}: "end" must look like 2027-01-01T06:00`);
  if (e.start && e.end && e.end <= e.start) problems.push(`${where}: "end" is before "start"`);
  if (e.genres && (!Array.isArray(e.genres) || !e.genres.length)) problems.push(`${where}: "genres" must be a list with at least one genre`);
  (Array.isArray(e.genres) ? e.genres : []).forEach((g) => {
    if (!GENRES.includes(g)) problems.push(`${where}: unknown genre "${g}" (allowed: ${GENRES.join(', ')})`);
  });
  if (e.lineup && !Array.isArray(e.lineup)) problems.push(`${where}: "lineup" must be a list`);
  if (e.price !== undefined && e.price !== null && typeof e.price !== 'number') problems.push(`${where}: "price" must be a number or null`);
  ['ticketUrl', 'sourceUrl'].forEach((k) => {
    if (e[k] && !/^https:\/\//.test(e[k])) problems.push(`${where}: "${k}" must start with https://`);
  });
  if (e.lastChecked && !DATE.test(e.lastChecked)) problems.push(`${where}: "lastChecked" must look like 2026-12-31`);
});

if (problems.length) {
  console.error(`✖ Found ${problems.length} problem(s) in data/events.json:`);
  problems.forEach((p) => console.error('  - ' + p));
  process.exit(1);
}
console.log(`✔ data/events.json looks good (${data.events.length} events).`);
