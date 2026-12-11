// Lists the events of the next N days, grouped by the page that announces them (sourceUrl),
// so the daily check opens every source page only once.
// Run it with:  node tools/update/upcoming.mjs 10
import { readFileSync } from 'node:fs';
import { berlinDate } from '../lib/event-time.mjs';

const days = Number(process.argv[2] || 10);
const data = JSON.parse(readFileSync(new URL('../../data/events.json', import.meta.url), 'utf8'));
let sources = {};
try {
  sources = JSON.parse(readFileSync(new URL('../../data/sources.json', import.meta.url), 'utf8'));
} catch {
  // no source list: the output simply has no reading hints
}

const today = berlinDate();
const last = berlinDate(new Date(Date.now() + days * 864e5));

// how to read each host, from sources.json
const hint = {};
for (const list of ['clubs', 'crews', 'calendars']) {
  for (const s of sources[list] || []) {
    try { hint[new URL(s.url).host.replace(/^www\./, '')] = s.howToRead; } catch { /* entry without a valid url */ }
  }
}

// events of the window, grouped by source page
const groups = new Map();
for (const e of data.events || []) {
  const day = (e.start || '').slice(0, 10);
  if (day < today || day > last) continue;
  const key = e.sourceUrl || '(no sourceUrl)';
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(e);
}

let n = 0;
console.log(`Events from ${today} to ${last} (Berlin), grouped by source page:\n`);
for (const [url, list] of [...groups.entries()].sort((a, b) => a[1][0].start.localeCompare(b[1][0].start))) {
  let host = '';
  try { host = new URL(url).host.replace(/^www\./, ''); } catch { /* "(no sourceUrl)" */ }
  console.log(`## ${url}${hint[host] ? `   (howToRead: ${hint[host]})` : ''}`);
  for (const e of list) {
    n++;
    const price = e.priceNote ? `"${e.priceNote}"` : (e.price === null || e.price === undefined ? 'unknown' : `${e.price} €`);
    console.log(`- ${e.id} | ${e.start}${e.end ? ' – ' + e.end : ''} | ${e.name} | ${e.venue}, ${e.city} | ${(e.genres || []).join(', ')} | price ${price} | lineup: ${(e.lineup || []).join(', ') || '–'} | lastChecked ${e.lastChecked || '–'}`);
  }
  console.log('');
}
console.log(`${n} events on ${groups.size} source pages.`);
