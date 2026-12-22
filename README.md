# emodimo6

A fast, zero-build browser arcade featuring **6 fun mini-games** with saved high scores, responsive mobile support, Web Audio sound effects, and dedicated placeholder slots for **all 9 Adsterra ad formats**.

## Games Included
1. **Emoji Catch** — Catch falling emojis for combos and dodge the bombs.
2. **Neon Snake** — Classic snake with keyboard and mobile D-pad controls.
3. **Flappy Spark** — Tap or press Space to fly through glowing pipes.
4. **Memory Flip** — Match all 8 emoji pairs in the fewest moves.
5. **Reaction Tap** — Measure your reaction speed in milliseconds.
6. **Tic-Tac-Toe AI** — Play against a smart AI or a friend locally.

## Adsterra Ad Slots (9 Formats)
All slots are pre-built in `index.html` and centrally configurable in `ads-config.js`:

| # | Format | Placement |
|---|--------|-----------|
| 1 | **Popunder** | `<head>` script slot / `popunderScriptUrl` |
| 2 | **Native Banner** | Responsive full-width container above High Scores |
| 3 | **Social Bar** | Dismissible floating bottom-right script slot |
| 4 | **Banner 468×60** | Below active game stage & mid-page |
| 5 | **Banner 300×250** | Hero right column rectangle |
| 6 | **Banner 160×300** | Sticky left rail (desktop) |
| 7 | **Banner 160×600** | Sticky right rail (desktop) |
| 8 | **Banner 320×50** | Mobile banner above footer |
| 9 | **Banner 728×90** | Top leaderboard banner |

### Activating Real Ads
Open `ads-config.js`, set `enabled: true`, and paste your Adsterra script URLs / HTML snippets into the matching fields. Alternatively, paste your `<script>` tags directly inside the commented slot markers in `index.html`.

## Run Locally
Open `index.html` directly in a browser, or serve the folder with any static server:
```bash
npx serve .
```
