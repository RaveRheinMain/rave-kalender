# Rave-Kalender Rhein-Main

A free calendar of upcoming raves and club nights in Frankfurt, Mainz, Wiesbaden, Darmstadt, Offenbach and Hanau, in the style of a wall of 90s rave flyers.

> **Real events.** Every event in `data/events.json` is announced by the club or the organizer themselves, linked in `sourceUrl`. The first research pass was done on 10 December 2026. Where to look for new events is listed in `data/sources.json`.

## What is in this folder

| File | What it is | Do you need to touch it? |
| --- | --- | --- |
| `data/events.json` | **All events.** The only file that changes day to day. | Yes, this is where events live |
| `data/sources.json` | **Where to look for events:** calendars, clubs and crews, with notes on how to read each one | When you find a new source |
| `index.html` | The page itself | Rarely |
| `assets/style.css` | The look: colours, fonts, flyer style | Only to change the design |
| `assets/app.js` | Filters, language switch, detail view, genre names and colours | Rarely |
| `assets/fonts/` | The three fonts, stored here so no visitor data goes to Google | No |
| `impressum.html` | Impressum (legal notice), German and English | Only if your address or email changes |
| `datenschutz.html` | Privacy policy, German and English | Only if you add something that sends visitor data somewhere |
| `assets/legal.js` | Language switch for those two pages | No |
| `tools/check-events.mjs` | Checks `events.json` for typos | No |
| `.github/workflows/check-events.yml` | Tells GitHub to run that check on every change | No |

There is no database, no server and no build step. GitHub Pages serves these files as they are.

**After changing `assets/app.js` or `assets/style.css`:** also change the date after `?v=` in `index.html` (two places, for example `?v=2026-12-11-2` to `?v=2027-01-05`; also in `impressum.html` and `datenschutz.html`). Otherwise phones may keep the old file from their cache next to the new `index.html`, and the site can show no events until the cache runs out.

## Impressum and privacy page

`impressum.html` holds the name, address and email shown in the Impressum. They appear once in the contact box near the top (shared by the German and English version) and the name once more under "§ 18 Abs. 2 MStV". If you move or change your email, update both spots.

`datenschutz.html` says the site has no cookies, no tracking and no embedded third-party content. If you ever add analytics, an embedded map, a contact form or ads, that page has to be updated first.

Both pages use `assets/style.css` too, so when you change the `?v=` date in `index.html`, change it in these two files as well.

These texts are a good-faith starting point, not legal advice.

## How to add or change an event

Open `data/events.json` on GitHub, click the pencil icon, and copy an existing event block. One event looks like this:

```json
{
  "id": "2027-02-06-beispiel-rave",
  "name": "Beispiel Rave",
  "start": "2027-02-06T23:00",
  "end": "2027-02-07T06:00",
  "city": "Mainz",
  "venue": "Haus Mainusch",
  "genres": ["techno", "dnb"],
  "lineup": ["Artist One", "Artist Two"],
  "price": 10,
  "priceNote": "VVK 10 € / AK 12 €",
  "description": "One or two sentences.",
  "ticketUrl": "https://…",
  "sourceName": "Haus Mainusch",
  "sourceUrl": "https://haus-mainusch.de/…",
  "lastChecked": "2027-01-20"
}
```

Rules:

- **Only events the venue or organizer lists themselves.** An event goes in only if the club or the organizer announces it on their own website or their own Instagram or Facebook page. If it is **only** on third-party sites like ra.co, regioactive, Xceed, mvp.de or rausgegangen, leave it out. Those sites are fine for finding events, then check the club or organizer.
- **sourceUrl: the venue's or organizer's own page that lists the event**, best the club website page for that night. If the club has no website or doesn't list it, use the organizer's website; otherwise the event on the club's or organizer's Facebook or Instagram. **Never link third-party sites.** `data/sources.json` has the right link for each club.
- **ticketUrl** (optional): only the venue's or organizer's own ticket shop.

- **id**: unique, lowercase, only letters, numbers and `-`. Date plus name works well.
- **start / end**: German local time, written as `YYYY-MM-DDTHH:MM`. `end` is optional. If the club has not said when it starts, write only the date (`2027-01-22`); the site then shows "Uhrzeit unbekannt".
- **address** and **promoter** (optional): street address for the map link, and who runs the night.
- **genres**: one or more genre ids, lowercase with `-` between words. The first one sets the flyer colour. The site knows `techno`, `house`, `dnb`, `hardtechno`, `trance`, `bass` and `other`, but any new genre works too (see below).
- **price**: a number in euros, `0` for free entry, or `null` if unknown. An unknown price is left off the flyer, and the event view says "Eintritt: unbekannt". `priceNote` (optional) is shown instead of the number, for things like "Spende", "VVK / AK" or "ausverkauft".
- **secretLocation** (optional): `true` hides the map link. Add a `locationNote` like "Adresse per Telegram".

### New genres

The genre filter is built from the events. A genre gets its own filter button as soon as at least one upcoming event uses it, and disappears again when no upcoming event has it. So to add Dubstep, simply write `"genres": ["dubstep"]` on a Dubstep event.

A new genre gets a name made from its id (`deep-house` becomes "Deep House") and a free colour. To choose the name or colour yourself, add a `genres` section at the top of `events.json`:

```json
"genres": {
  "dubstep": { "de": "Dubstep", "en": "Dubstep", "color": "#ffd23f" },
  "dnb": { "de": "DnB", "en": "DnB" }
},
```

Pick light, bright colours so the black text on the flyers stays readable.

Past events disappear from the site by themselves, so old entries do no harm. They can be cleaned up now and then.

When you save, GitHub checks the file. If you see a red ✖ next to your change, open it to read what is wrong.

## Try it on your own computer

Opening `index.html` directly does not load the events (browsers block that). From this folder, run:

```
npx serve .
```

and open the address it prints.

## Fonts

Anton, Rubik Mono One and Space Mono, all under the SIL Open Font License (see `assets/fonts/`).
