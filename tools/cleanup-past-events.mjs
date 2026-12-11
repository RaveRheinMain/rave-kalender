// Removes events that are over from data/events.json.
// Run it with:  node tools/cleanup-past-events.mjs
// The daily GitHub workflow runs it every morning (see .github/workflows/daily-update.yml).
//
// An event counts as over with the same rule the site uses (assets/app.js):
//   - it ends at "end" if it has one,
//   - otherwise 8 hours after "start",
//   - an event with only a date (no start time) counts as starting at 22:00.
// All times are German local time (Europe/Berlin). The rule lives in tools/lib/event-time.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { berlinNow, endOf } from './lib/event-time.mjs';

const file = new URL('../data/events.json', import.meta.url);
const raw = readFileSync(file, 'utf8');
const data = JSON.parse(raw);
const now = berlinNow();

const keep = [];
const gone = [];
for (const e of data.events || []) {
  const end = endOf(e);
  if (end && end <= now) gone.push(e); else keep.push(e);
}

if (!gone.length) {
  console.log(`Nothing to remove (${keep.length} events, now ${now} Berlin time).`);
  process.exit(0);
}
data.events = keep;
// same 2-space formatting as the file, and keep its final newline
writeFileSync(file, JSON.stringify(data, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
console.log(`Removed ${gone.length} past event(s), ${keep.length} left (now ${now} Berlin time):`);
gone.forEach((e) => console.log(`  - ${e.start}  ${e.name} (${e.venue})`));
