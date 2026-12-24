# Turn on visit counting (about 5 minutes, once)

1. Open https://sheets.new and name the sheet `ROOTS visits`.
2. **Extensions > Apps Script**. Delete what is there, paste all of `analytics/Code.gs`, press Save.
3. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Press Deploy and allow access.
4. Copy the web app link (it ends in `/exec`) into `tools.js`: `analytics: "https://script.google.com/macros/s/.../exec"`. Commit. Browsers may keep the old `tools.js` for about 10 minutes.

Then open the website, wait 15 seconds, and look at the `visits` tab of the sheet.

## Where the data is

| Where | What | Who sees it |
|---|---|---|
| Google Sheet, `visits` tab | One row per page view with every column. File > Download > CSV | Only you |
| `data/*.csv` in this repository | Totals by day, tool, country, device and more, updated daily | Everyone, the repository is public |

Rows of single visitors stay out of the repository on purpose. A value seen in fewer than 3 visits is grouped as "other".
To update the CSV files at once: **Actions > Update visit totals > Run workflow**.

## Tools in the questionnaire study

The consent forms of the NeurIPS 2025 and ICLR 2027 tools say that the tool "does not send any information to the research team".
So nothing is counted on those two tool pages (`study: true` in `tools.js`). The home page still counts how often each one is opened.
After the consent form is updated and approved, change `study` to `false`, and update `privacy.html`.
