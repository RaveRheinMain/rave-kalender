# Research run (every third day)

Goal: find **new** raves and club nights from today until about **10 weeks ahead**, including **one-off events** (outdoor raves, open airs, collective pop-ups) that no club programme lists, find **new clubs and crews** in the area, and refresh the details of events you come across. Past events were already removed before you started.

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

## 4. Look for one-off events (outdoor raves, collective pop-ups)

Club programmes miss these. Collectives announce them on Instagram or Facebook, often only one or two weeks ahead, sometimes on the day itself.

- Go through the crews in `data/sources.json` that have `"oneOffs": true` (collectives that run their own outdoor raves and pop-ups, for example Kollektives Tanzen, EinKlang e.V. and Basskultur). Try their own website and Facebook first. Instagram profile pages need a login, but single posts (`instagram.com/<name>/p/…`) usually open in the Playwright browser without one: close the sign-up pop-up and read the caption. Find post links with `WebSearch` for their name plus "rave", "open air" or the month, or a Facebook event of theirs.
- Then do a few searches across the area, in German and English, for example: `Open Air Rave Mainz`, `Outdoor Rave Frankfurt`, `Free Rave Rheinufer`, `Rave Kastel`, `Pop-up Rave Offenbach`, `Kollektiv Rave Wiesbaden <Monat>`, `Glühweinrave Rhein-Main`, `Waldrave Hessen`. In winter also look for winter open airs and "Glühwein" raves.
- A one-off event found on a third-party site (RA, Xceed, rausgegangen, qrushapp and the like) goes on the site only after you find it on the organizer's own website, Facebook or Instagram (rule 3 in CLAUDE.md). If you can tell who the organizer is but cannot read their own page (Instagram login), leave the event out and list it in the notes with date, place and organizer, so the owner can check it.
- When you find a collective that runs such events and is not in `data/sources.json` yet, add it under `crews` with `"oneOffs": true`, its own Instagram/Facebook/website as `url`, and in `notes` what kind of events it runs and where it announces them.

## 5. Look for new clubs and crews

Spend a short part of the run (a few searches) on new venues, collectives and regular nights in Frankfurt, Offenbach, Mainz, Wiesbaden, Darmstadt and Hanau, especially for drum & bass, psytrance and Hanau, where the site is still thin. Add useful finds to `data/sources.json` in the same format as the existing entries, with `status`, `howToRead`, `notes` and `lastChecked`. Add their nights if they meet the rules.

## 6. Finish

- Set `updated` in `data/events.json` and in `data/sources.json` to today's date.
- Finish as described in CLAUDE.md (run the check, write `.update/notes.md`). In the notes, also say how many sources you read and which ones failed, and list one-off events you found but could not confirm on the organizer's own page.

Work efficiently: one visit per page where you can, no repeated reading of the same page, and no long detours.
