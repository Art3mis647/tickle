# Tickle

Guess how news moves stocks. A daily game for learning only, not financial advice.

## Put it online (GitHub Pages) - about 3 minutes

1. On github.com click **New repository**, name it (for example `tickle`), leave it **empty** (no README), and click **Create**. Copy the repo URL.
2. In Terminal, from this folder, run (paste your URL):

   ```bash
   bash publish.sh https://github.com/YOUR-NAME/tickle.git
   ```

3. On github.com open the repo's **Settings -> Pages** and set **Source** to **GitHub Actions**. When the **Actions** tab shows a green check, the game is live at `https://YOUR-NAME.github.io/tickle/`.

No Node.js or other tools are needed on your computer. GitHub builds the site for you on every push.
The first push may ask you to sign in; GitHub wants a personal access token instead of your password. If that is a hassle, use GitHub Desktop below.
Prefer no Terminal? Install GitHub Desktop, choose **File -> Add Local Repository** with this folder, click **Publish repository**, then do step 3.

## Run it locally (optional, needs Node.js 18+)

```bash
npm install
npm run dev
```

## Add or refresh events

The game's events live inside `src/App.jsx` (generated from `data/tickle-dataset.json`).

```bash
python3 tools/tickle_refresh.py check                       # re-measure every event against Yahoo and lint the text
python3 tools/tickle_refresh.py add new-events.json --dry-run
python3 tools/tickle_refresh.py add new-events.json         # fills prices, updates data/ and src/App.jsx
git add -A && git commit -m "New events" && git push        # GitHub redeploys automatically
```

See the header of `tools/tickle_refresh.py` for the `new-events.json` format. Adding events reshuffles which events land on which daily dates, so publish updates when everyone can reload at once.

## Notes

- Streaks and stats are stored in each player's own browser (localStorage). There is no account, leaderboard or sync.
- Everyone gets the same daily game: it is seeded by the New York date.
- Renaming the game: search `tickle` in `src/App.jsx` (logo, help text, share text), `index.html` and `package.json`. Changing the storage keys (`tickle:`) resets saved stats.
