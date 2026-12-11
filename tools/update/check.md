# Daily check (the light run)

Goal: keep the events of the **next 7 days** correct, with as little reading as possible. You do **not** search for new clubs or browse calendars today. A full research run happens every third day.

Past events were already removed by `tools/cleanup-past-events.mjs` before you started.

1. Run `node tools/update/upcoming.mjs 7`. It lists the events of the next 7 days, grouped by the page that announces them (`sourceUrl`), with a hint how to read that site.
2. Open each listed source page **once**:
   - Try `WebFetch` first. If the page comes back empty or without the programme (sites built with JavaScript, marked `howToRead: browser`), open it with the Playwright browser tools and read the page text (snapshot). Close the browser tab when done.
   - For the club programme pages that list many nights, read only the part that covers the next 7 days.
3. For each event on that page, compare with the source and update what changed: date, start/end time, name, line-up, price/priceNote, ticketUrl, and "ausverkauft"/sold out. Set `lastChecked` to today on every event you could confirm.
4. Removing:
   - Remove an event only when the source clearly says it is cancelled or postponed ("abgesagt", "fällt aus", "verschoben"), or when the venue's own programme shows a different event on that date. Say why in the notes.
   - If you simply cannot find the event anymore, or the page cannot be read, **keep it** and list it in the notes ("not found on the source anymore" / "could not read the page").
5. If a page you opened anyway shows a night in the next 7 days that is not on the site yet and clearly meets the rules in CLAUDE.md, add it. Do not go looking for more.
6. Do not change `data/sources.json` in the daily check, except `lastChecked` and `status` of a source whose page you read (use `ok` or `not-read`).
7. Finish as described in CLAUDE.md (run the check, write `.update/notes.md`).

Keep it short: you should not need more than one visit per source page.
