// Writes the pull request text: what changed in data/events.json (and data/sources.json)
// compared with the live site (the main branch).
// Run it with:  node tools/update/summarize-changes.mjs <old-events.json> <old-sources.json> <notes.md> <previous-pr-body.md> <run-line>
// Every argument may point to a missing file. The text goes to stdout.
import { readFileSync, existsSync } from 'node:fs';

const [oldEventsPath, oldSourcesPath, notesPath, prevBodyPath, runLine = ''] = process.argv.slice(2);
const read = (p) => (p && existsSync(p) ? readFileSync(p, 'utf8') : '');
const json = (p, fallback) => { try { return JSON.parse(read(p)); } catch { return fallback; } };

const before = json(oldEventsPath, { events: [] }).events || [];
const after = JSON.parse(readFileSync(new URL('../../data/events.json', import.meta.url), 'utf8')).events || [];
const srcBefore = json(oldSourcesPath, {});
const srcAfter = json(new URL('../../data/sources.json', import.meta.url).pathname, {});

const berlinNow = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' })
  .format(new Date()).replace(' ', 'T');
const endOf = (e) => {
  if (/T\d{2}:\d{2}$/.test(e.end || '')) return e.end;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(e.start || '');
  if (!m) return '';
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], m[4] === undefined ? 22 : +m[4], m[5] === undefined ? 0 : +m[5]);
  return new Date(t + 8 * 3600e3).toISOString().slice(0, 16);
};

const fmtDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(s || '');
  return m ? `${m[3]}.${m[2]}.${m[4] ? ' ' + m[4] : ''}` : s;
};
const price = (e) => e.priceNote || (e.price === null || e.price === undefined ? 'unknown' : `${e.price} €`);
const link = (e) => (e.sourceUrl ? `[${e.sourceName || 'source'}](${e.sourceUrl})` : 'no link');
const line = (e) => `**${fmtDate(e.start)}** ${esc(e.name)} · ${esc(e.venue)}, ${e.city} · ${(e.genres || []).join(', ')} · ${price(e)} · ${link(e)}`;

const oldById = new Map(before.map((e) => [e.id, e]));
const newById = new Map(after.map((e) => [e.id, e]));
const added = after.filter((e) => !oldById.has(e.id));
const removed = before.filter((e) => !newById.has(e.id));
const past = removed.filter((e) => endOf(e) <= berlinNow);
const dropped = removed.filter((e) => endOf(e) > berlinNow);

const FIELDS = { name: 'name', start: 'start', end: 'end', venue: 'club', city: 'city', address: 'address', genres: 'genres',
  lineup: 'line-up', price: 'price', priceNote: 'price text', ticketUrl: 'tickets', sourceUrl: 'link', sourceName: 'link name',
  description: 'description', promoter: 'organizer' };
// keeps names like "SVN_K" or "*Star*" from turning into italics on GitHub
const esc = (t) => String(t).replace(/([\\`*_[\]<>|~])/g, '\\$1');
const show = (k, v) => {
  if (v === undefined || v === null || v === '') return '–';
  if (Array.isArray(v)) return v.length ? esc(v.join(', ')) : '–';
  if (k === 'start' || k === 'end') return fmtDate(v);
  if (k === 'ticketUrl' || k === 'sourceUrl') return String(v);
  const s = String(v);
  return esc(s.length > 80 ? s.slice(0, 77) + '…' : s);
};
const changed = [];
for (const e of after) {
  const o = oldById.get(e.id);
  if (!o) continue;
  const diffs = Object.keys(FIELDS).filter((k) => JSON.stringify(o[k] ?? null) !== JSON.stringify(e[k] ?? null));
  if (diffs.length) changed.push({ e, o, diffs });
}

// sources.json: new or changed entries (by name)
const srcList = (s) => ['calendars', 'clubs', 'crews'].flatMap((k) => (s[k] || []).map((x) => ({ ...x, _list: k })));
const srcOld = new Map(srcList(srcBefore).map((s) => [s.name, s]));
const srcNew = srcList(srcAfter).filter((s) => !srcOld.has(s.name));
const srcChanged = srcList(srcAfter).filter((s) => {
  const o = srcOld.get(s.name);
  return o && (o.url !== s.url || o.status !== s.status || o.notes !== s.notes);
});

const out = [];
out.push(`## Changes compared with the live site`);
out.push('');
out.push(`**${added.length} new · ${changed.length} changed · ${dropped.length} removed · ${past.length} past removed**` +
  ` · ${after.length} events after merging`);
out.push('');
if (added.length) {
  out.push(`### New events (${added.length})`, '');
  added.sort((a, b) => a.start.localeCompare(b.start)).forEach((e) => out.push(`- ${line(e)}`));
  out.push('');
}
if (changed.length) {
  out.push(`### Changed events (${changed.length})`, '');
  changed.sort((a, b) => a.e.start.localeCompare(b.e.start)).forEach(({ e, o, diffs }) => {
    out.push(`- **${fmtDate(e.start)}** ${esc(e.name)} · ${esc(e.venue)} · ${link(e)}`);
    diffs.forEach((k) => out.push(`  - ${FIELDS[k]}: ${show(k, o[k])} → ${show(k, e[k])}`));
  });
  out.push('');
}
if (dropped.length) {
  out.push(`### Removed events (${dropped.length}) — not over yet, see the notes for why`, '');
  dropped.forEach((e) => out.push(`- ${line(e)}`));
  out.push('');
}
if (past.length) {
  out.push(`<details><summary>Past events removed (${past.length})</summary>`, '');
  past.forEach((e) => out.push(`- ${fmtDate(e.start)} ${esc(e.name)} · ${esc(e.venue)}`));
  out.push('', '</details>', '');
}
if (srcNew.length || srcChanged.length) {
  out.push(`### Source list (data/sources.json)`, '');
  srcNew.forEach((s) => out.push(`- new: **${s.name}** (${s._list}, ${(s.cities || []).join(', ')}) ${s.url || ''}`));
  srcChanged.forEach((s) => out.push(`- updated: ${s.name} (${s.status})`));
  out.push('');
}

// Notes: today's run first, then the notes of earlier runs that are still in this pull request.
const MARK = '<!-- run-notes -->';
const prev = read(prevBodyPath);
const prevNotes = prev.includes(MARK) ? prev.slice(prev.indexOf(MARK) + MARK.length).trim() : '';
const notes = read(notesPath).trim();
out.push(MARK, '');
if (runLine || notes) {
  out.push(`### ${runLine || 'Notes'}`, '');
  out.push(notes || '_No notes from this run._', '');
}
if (prevNotes) out.push(prevNotes, '');
let body = out.join('\n');
if (body.length > 60000) body = body.slice(0, 60000) + '\n\n_(cut, too long for GitHub)_';
process.stdout.write(body);
