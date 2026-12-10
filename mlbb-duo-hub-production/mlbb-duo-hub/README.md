# MLBB Duo Hub
Two Players. One Journey. One Legend.

A single-device, single-browser duo tracker for Mobile Legends. No login, no backend, no cloud. Data lives in IndexedDB.

## Run
- Laragon: put the folder in `C:\laragon\www\` and open `http://localhost/mlbb-duo-hub/`.
- Or: `python -m http.server 8080` in the folder, then open `http://localhost:8080`.
- Always open the app from the SAME address. `localhost`, `mlbb-duo-hub.test` and `file://` each have their own separate database.
- Charts (Statistics) and fonts load from the internet (Chart.js CDN, Google Fonts); everything else works offline.

## Pages
Dashboard, Statistics, Matches (search/filter/edit/delete), Missions, Achievements, Profile (with avatars), Seasons, Settings.

## How it works
- Matches are the only gameplay data. EXP, level, missions, achievements, streaks and all statistics are calculated from them (`js/gamification.js`, `js/statistics.js`), so nothing can drift from real records.
- Every change is written to IndexedDB immediately; the top bar shows the last saved time.
- RESET SEASON (Seasons page): two confirmations (second one: type RESET). Erases all matches and everything derived from them, creates a fresh season. Profiles, duo name, avatars and theme are kept. No archive exists.
- RESET ALL DATA (Settings): three confirmations (type DELETE). Erases everything and returns to a blank state; demo data does not come back.
- Backup (Settings): export to `mlbb-duo-hub-backup-YYYY-MM-DD.json`. Import validates every field first, asks for confirmation, then replaces all data in one atomic transaction (a bad or failed import changes nothing).

## Important limits
Browser storage is not permanent: it can be lost if you clear browser data, reset the browser profile, or the disk fails. Export a backup regularly and keep it outside the browser.

## Deploy (Vercel)
Static site: no build step. Import the folder in Vercel with Framework "Other", empty build command, output directory `.`. Use the *-production* package (no demo data). Each visitor gets their own private data in their own browser; nothing is sent to a server. Data belongs to the site address, so changing the domain starts a fresh empty app (restore from a backup).

## Demo data
First launch creates demo matches (marked "demo"). Use "Clear demo data" on the dashboard, or delete `data/demo.js` and its `<script>` tags before production (then the first launch starts empty with default names).

## Customizing
- Heroes: `data/heroes.js` (append `["Name","Role"]`). Real artwork: put images in `assets/heroes/` named in lowercase letters/numbers only (`layla.png`, `popolandkupa.png`); otherwise role emblems are shown.
- Database changes: bump `VER` in `js/database.js` and add a step in `onupgradeneeded`.
