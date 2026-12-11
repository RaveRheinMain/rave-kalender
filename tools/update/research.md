# Research run (every third day)

Goal: find **new** raves and club nights from today until about **10 weeks ahead**, find **new clubs and crews** in the area, and refresh the details of events you come across. Past events were already removed before you started.

## 1. Know what is there

- Read `data/sources.json`: `calendars`, `clubs` and `crews`, each with a `url`, `howToRead`, `notes`, `status` and `lastChecked`. The `notes` contain what earlier runs learned (which page lists what, which sites need a browser, which crews post where). Follow them.
- Run `node tools/update/upcoming.mjs 70` to see which events are already on the site. You do not need to read all of `data/events.json`.

## 2. Go through the clubs and crews

For every club and crew with an own page (`status` `ok`, `not-read` or `not-checked`):

- Open its programme or events page once. Use `WebFetch` first; for `howToRead: browser` pages (or when `WebFetch` returns no programme) use the Playwright browser tools and read the page text. Close tabs when done.
- Note every night up to 10 weeks ahead that meets the rules in CLAUDE.md. Open a night's own page only when you need details the programme page does not show (time, price, line-up).
- Add nights that are not on the site yet. For nights that are already there, update what changed and set `lastChecked`.
- Update that source's `lastChecked` (today), `status`, and `notes` if you learned something useful for the next run (for example "programme moved to /events", "only posts on Instagram").
- Skip sources with `status` `no-own-link` or `nothing-found` unless their `lastChecked` is more than 30 days ago.
- Instagram usually needs a login. If you cannot read it, set `status` to `not-read`, keep going and mention it in the notes. Facebook event pages are often readable without a login.

## 3. Use the calendars to find what the clubs missed

Read the third-party calendars in `calendars` (Resident Advisor for Frankfurt and for Rheinland-Pfalz/Mainz, Xceed for Frankfurt and Mainz, and the others with `status` `ok`). Follow their notes (for example RA: one week at a time with `?startDate=…&endDate=…`). For each night you do not have yet, look for it on the venue's or organizer's **own** page. Add it only if you find it there, and link that own page. Nights you find only on third-party sites stay out; list the bigger ones in the notes in one line each.

## 4. Look for new clubs and crews

Spend a short part of the run (a few searches) on new venues, collectives and regular nights in Frankfurt, Offenbach, Mainz, Wiesbaden, Darmstadt and Hanau, especially for drum & bass, psytrance and Hanau, where the site is still thin. Add useful finds to `data/sources.json` in the same format as the existing entries, with `status`, `howToRead`, `notes` and `lastChecked`. Add their nights if they meet the rules.

## 5. Finish

- Set `updated` in `data/events.json` and in `data/sources.json` to today's date.
- Finish as described in CLAUDE.md (run the check, write `.update/notes.md`). In the notes, also say how many sources you read and which ones failed.

Work efficiently: one visit per page where you can, no repeated reading of the same page, and no long detours.
