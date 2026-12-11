// Removes events that are over from data/events.json.
// Run it with:  node tools/cleanup-past-events.mjs
// The daily GitHub workflow runs it every morning (see .github/workflows/daily-update.yml).
//
// An event counts as over with the same rule the site uses (assets/app.js):
//   - it ends at "end" if it has one,
//   - otherwise 8 hours after "start",
//   - an event with only a date (no start time) counts as starting at 22:00.
// All times are German local time (Europe/Berlin).
import { readFileSync, writeFileSync } from 'node:fs';

const DEFAULT_LENGTH_HOURS = 8;
const file = new URL('../data/events.json', import.meta.url);
const raw = readFileSync(file, 'utf8');
const data = JSON.parse(raw);

// "now" in Berlin, as "YYYY-MM-DDTHH:MM", so it compares directly with the event times.
const parts = Object.fromEntries(
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]),
);
const now = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;

function plusHours(local, hours) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(local || '');
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], m[4] === undefined ? 22 : +m[4], m[5] === undefined ? 0 : +m[5]);
  return new Date(t + hours * 3600e3).toISOString().slice(0, 16);
}

function endOf(e) {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(e.end || '')) return e.end;
  return plusHours(e.start, DEFAULT_LENGTH_HOURS);
}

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
writeFileSync(file, JSON.stringify(data, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
console.log(`Removed ${gone.length} past event(s), ${keep.length} left (now ${now} Berlin time):`);
gone.forEach((e) => console.log(`  - ${e.start}  ${e.name} (${e.venue})`));
