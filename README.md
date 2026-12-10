# Rave-Kalender Rhein-Main

A free calendar of upcoming raves and club nights in Frankfurt, Mainz, Wiesbaden, Darmstadt, Offenbach and Hanau, in the style of a wall of 90s rave flyers.

> **Version 1 uses example data.** Every event in `data/events.json` is made up (`"example": true`). The clubs are real, the events and artists are not. Real events come with the daily research run.

## What is in this folder

| File | What it is | Do you need to touch it? |
| --- | --- | --- |
| `data/events.json` | **All events.** The only file that changes day to day. | Yes, this is where events live |
| `index.html` | The page itself | Rarely |
| `assets/style.css` | The look: colours, fonts, flyer style | Only to change the design |
| `assets/app.js` | Filters, language switch, detail view | No |
| `assets/fonts/` | The three fonts, stored here so no visitor data goes to Google | No |
| `tools/check-events.mjs` | Checks `events.json` for typos | No |
| `.github/workflows/check-events.yml` | Tells GitHub to run that check on every change | No |

There is no database, no server and no build step. GitHub Pages serves these files as they are.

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
  "sourceName": "Instagram @crewname",
  "sourceUrl": "https://…",
  "lastChecked": "2027-01-20"
}
```

Rules:

- **id**: unique, lowercase, only letters, numbers and `-`. Date plus name works well.
- **start / end**: German local time, written as `YYYY-MM-DDTHH:MM`. `end` is optional.
- **genres**: one or more of `techno`, `house`, `dnb`, `hardtechno`, `trance`, `bass`, `other`. The first one sets the flyer colour.
- **price**: a number in euros, `0` for free entry, or `null` if unknown. `priceNote` (optional) is shown instead, for things like "Spende" or "VVK / AK".
- **secretLocation** (optional): `true` hides the map link. Add a `locationNote` like "Adresse per Telegram".
- **example**: only for made-up events. Delete the example events once real ones are in.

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
