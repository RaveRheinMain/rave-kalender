# Rave-Kalender Rhein-Main

**All upcoming raves and club nights in Frankfurt, Offenbach, Mainz, Wiesbaden, Darmstadt and Hanau, on one page, in the style of a wall of 90s rave flyers.**

👉 **[raverheinmain.github.io/rave-kalender](https://raverheinmain.github.io/rave-kalender/)**

![The Rave-Kalender on a desktop and on a phone](docs/screenshot.jpg)

## Features

- **Every night as a flyer**, grouped by *Heute*, *Morgen*, *Dieses Wochenende*, *Nächste Woche* and by month.
- **Filters** for genre, city, date (today, weekend, 7 days or a date range) and club, plus a free-text search for names, clubs and DJs. Every filter shows how many events it would find and hides options that would find nothing.
- **Shareable links:** the filters and the open event live in the address bar, so any view can be sent to friends.
- **Detail view** with the full line-up, entry price, a map link and a link to the club's or organizer's own page.
- **German and English**, remembered on the device.
- **Built for phones first:** the filters fold away behind one button, and the back button closes an open event.
- **Private by design:** no cookies, no tracking, no ads, and the fonts are served from this repository, so no visitor data goes to Google.
- **No build step and no server:** plain HTML, CSS and JavaScript, served as they are by GitHub Pages.

## Where the events come from

Every event comes from the club or the organizer themselves, and links back to that page.

- **Only nights the venue or organizer announces on their own website, Instagram or Facebook page.** Third-party calendars (Resident Advisor, Xceed, regioactive, rausgegangen and similar) are only used to *find* nights. A night that is only listed there stays out.
- **`sourceUrl`** always points to the club's or organizer's own page, never to a third-party site. **`ticketUrl`** is only their own ticket shop.
- **Electronic music only:** techno, house, drum & bass, trance, psytrance, hardtechno, bass, hardcore and similar. No charts, 80s/90s, Ü30, schlager or concerts, and no fetish or play parties.
- **Nothing is invented.** Times, prices and line-ups come from the source page. An unknown price or start time is shown as unknown.

The full rules are in [`CLAUDE.md`](CLAUDE.md). The clubs, crews and calendars that are checked, with notes on how to read each one, are in [`data/sources.json`](data/sources.json).

## How the data stays up to date

All events live in one file, [`data/events.json`](data/events.json). Past events disappear from the page on their own, and a GitHub workflow keeps the file current:

Every morning at about 5:17 (German time), [`.github/workflows/daily-update.yml`](.github/workflows/daily-update.yml):

1. **Removes past events** with `tools/cleanup-past-events.mjs`. This needs no AI.
2. **Lets Claude check or research**, following the rules in `CLAUDE.md`:
   - **Daily check** ([`tools/update/check.md`](tools/update/check.md)): re-reads the source pages of the next 7 days and fixes times, prices, line-ups and cancellations.
   - **Research, every third day** ([`tools/update/research.md`](tools/update/research.md)): goes through every club, the crews with their own channels, RA and Xceed, and searches for one-off events (outdoor raves, pop-ups). Adds new nights up to about 10 weeks ahead and grows the list of clubs, crews (with their Instagram) and one-off locations in `data/sources.json`.
3. **Checks the file** with `tools/check-events.mjs`.
4. **Opens one pull request**, "Event update ‹date›", listing what is new, changed and removed, plus Claude's notes.

**Nothing goes live until the pull request is merged by hand.** If it is not merged, the next morning's run adds to the same pull request. If it is closed without merging, the changes are dropped and the next run starts fresh.

To start a run by hand: **Actions → Daily event update → Run workflow**, then pick `check`, `research` or `cleanup-only`.

<details>
<summary><b>One-time setup of the workflow</b></summary>

- Repository secret **`CLAUDE_CODE_OAUTH_TOKEN`**, made with `claude setup-token` (valid for one year). Without it, only past events are removed.
- **Settings → Actions → General → Workflow permissions:** "Read and write permissions" and "Allow GitHub Actions to create and approve pull requests".

</details>

## Adding or changing an event by hand

Open `data/events.json` on GitHub, click the pencil icon and copy an existing event block. One event looks like this:

```json
{
  "id": "2027-02-06-beispiel-rave",
  "name": "Beispiel Rave",
  "start": "2027-02-06T23:00",
  "end": "2027-02-07T06:00",
  "city": "Mainz",
  "venue": "Haus Mainusch",
  "address": "Beispielstraße 1",
  "genres": ["techno", "dnb"],
  "lineup": ["Artist One", "Artist Two"],
  "price": 10,
  "priceNote": "VVK 10 € / AK 12 €",
  "description": "Ein oder zwei kurze Sätze auf Deutsch.",
  "ticketUrl": "https://…",
  "sourceName": "Haus Mainusch",
  "sourceUrl": "https://haus-mainusch.de/…",
  "lastChecked": "2027-01-20"
}
```

| Field | What goes in |
| --- | --- |
| `id` | Unique, lowercase `a-z`, `0-9` and `-`, date first. |
| `start`, `end` | German local time as `YYYY-MM-DDTHH:MM`. `end` is optional. Without a known start time, write only the date (`2027-01-22`); the site then shows "Uhrzeit unbekannt". |
| `city`, `venue`, `address` | `address` (street) is optional and used for the map link. |
| `genres` | One or more genre ids. The first one sets the flyer colour. See [New genres](#new-genres). |
| `lineup` | A list of artists, may be empty. |
| `price`, `priceNote` | `price` is a number in euros, `0` for free, or `null` if unknown. `priceNote` is shown instead, written like `8 € / ab 0 Uhr 10 €`, `VVK 10 € / AK 12 €`, `frei bis 0 Uhr` or `ausverkauft`. |
| `description` | One or two short sentences in German, in your own words. |
| `sourceName`, `sourceUrl` | The club's or organizer's own page for the night (see the rules above). |
| `ticketUrl` | Optional, only the club's or organizer's own ticket shop. |
| `promoter` | Optional, who runs the night. |
| `secretLocation`, `locationNote` | Optional. `true` hides the map link; add a note like "Adresse per Telegram". |
| `lastChecked` | The date the details were last checked on the source. |

Keep the events sorted by `start`. When you save, run `node tools/check-events.mjs` (or let the next daily run do it); it points out typos and missing fields.

### New genres

The genre filter is built from the events: a genre gets its own button as soon as one upcoming event uses it, and disappears when none does. So for a Dubstep night, simply write `"genres": ["dubstep"]`.

A new genre gets a name made from its id (`deep-house` becomes "Deep House") and a free colour. To choose them yourself, add it to the `genres` section at the top of `events.json`:

```json
"genres": {
  "dubstep": { "de": "Dubstep", "en": "Dubstep", "color": "#ffd23f" }
}
```

Pick light, bright colours so the black text on the flyers stays readable.

## Project structure

```
├── index.html                The event list
├── impressum.html            Impressum (legal notice), German and English
├── datenschutz.html          Privacy policy, German and English
├── CLAUDE.md                 Rules for the automatic updates (which events belong on the site)
├── LICENSE                   MIT License for the code
├── assets/
│   ├── app.js                Loads the events, draws the flyers, filters, language, detail view
│   ├── legal.js              Language switch of the Impressum and privacy pages
│   ├── style.css             The whole look, for all three pages
│   └── fonts/                Anton, Rubik Mono One and Space Mono, with their licenses
├── data/
│   ├── events.json           All events (the only file that changes day to day)
│   └── sources.json          Clubs, crews, calendars, one-off locations and search terms
├── tools/
│   ├── check-events.mjs      Checks events.json for mistakes
│   ├── cleanup-past-events.mjs  Removes events that are over
│   ├── lib/event-time.mjs    Shared time rules ("when is an event over?")
│   └── update/               Instructions and helpers for the daily update
│       ├── check.md          Task of the daily check
│       ├── research.md       Task of the research run
│       ├── upcoming.mjs      Lists the next days' events by source page
│       ├── summarize-changes.mjs  Writes the pull request text
│       └── mcp.json          Browser for Claude (Playwright)
├── docs/screenshot.jpg       The picture at the top of this page
└── .github/workflows/
    └── daily-update.yml      The daily update
```

## Working on the site

**Run it locally.** Opening `index.html` straight from the disk does not load the events (browsers block that). From the repository folder, start any static server and open the address it prints:

```
npx serve .
```

**After changing `assets/app.js`, `assets/style.css` or `assets/legal.js`,** raise the version tag after `?v=` in `index.html`, `impressum.html` and `datenschutz.html` (for example `?v=2026-12-11-8` → `?v=2027-01-05-1`). Otherwise phones may keep the old file from their cache next to the new page.

**Genre colours and names** are in `GENRE_INFO` at the top of `assets/app.js`. If you add one there, add its id to `KNOWN_GENRES` in `tools/check-events.mjs` too.

## Impressum and privacy

- [Impressum](https://raverheinmain.github.io/rave-kalender/impressum.html) · [Datenschutz](https://raverheinmain.github.io/rave-kalender/datenschutz.html)
- The name, address and email of the Impressum are in `impressum.html`: once in the contact box near the top and the name once more under "§ 18 Abs. 2 MStV".
- `datenschutz.html` says the site has no cookies, no tracking and no embedded third-party content. If analytics, an embedded map, a contact form or ads are ever added, that page has to be updated first.
- These texts are a good-faith starting point, not legal advice.

## License

- **Code:** [MIT License](LICENSE). Use it, change it, build your own city's calendar with it; just keep the copyright notice.
- **Event data** (`data/`): not covered by the MIT License. The events are compiled from public announcements by the clubs and organizers, and their names, line-ups and details belong to them. Every event links to its source.
- **Fonts:** Anton, Rubik Mono One and Space Mono keep their [SIL Open Font License 1.1](assets/fonts/) (license files included).
