// Shared time helpers for the scripts in tools/.
// All event times in data/events.json are German local time, written as
// "YYYY-MM-DDTHH:MM" (or only "YYYY-MM-DD" when the club gave no start time).
// Strings in that format sort and compare correctly as plain text, so the
// scripts compare them directly instead of building Date objects.

// Same rule as the site (assets/app.js): without "end", an event lasts 8 hours,
// and an event with only a date counts as starting at 22:00.
export const DEFAULT_LENGTH_HOURS = 8;
const NO_TIME_START_HOUR = 22;

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// Current time in Berlin as "YYYY-MM-DDTHH:MM".
export function berlinNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

// The Berlin calendar date of a moment as "YYYY-MM-DD".
export function berlinDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(date);
}

// When an event is over, as "YYYY-MM-DDTHH:MM" ('' if "start" is unreadable).
export function endOf(e) {
  if (DATE_TIME.test(e.end || '')) return e.end;
  const m = LOCAL.exec(e.start || '');
  if (!m) return '';
  const hour = m[4] === undefined ? NO_TIME_START_HOUR : +m[4];
  const minute = m[5] === undefined ? 0 : +m[5];
  // Date.UTC is only used as a calculator here, so no time zone shifts happen.
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], hour, minute);
  return new Date(t + DEFAULT_LENGTH_HOURS * 3600e3).toISOString().slice(0, 16);
}
