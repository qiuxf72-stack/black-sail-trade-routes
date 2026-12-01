# Black Sail Trade Routes

[![Bounty](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![Rank](https://make.fun/badge/best-pirate-game-20261130-1000/qiuxf72-stack/black-sail-trade-routes/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![Reward](https://make.fun/badge/best-pirate-game-20261130-1000/qiuxf72-stack/black-sail-trade-routes/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)

Four ports share the waters of the Ember Archipelago. Run silk and spices between them, or bring a royal escort abeam and take her gold. A heavy hold costs speed; more hands reload the guns faster and mend more hull per second.

## Set sail offline

From the repository root, run `node serve.ts` with Node.js 22.18 or later. Open `http://127.0.0.1:8080/` in a desktop browser with WebGL 2 and choose **Set Sail**. No downloads or frontend packages are required. Serve the files locally rather than opening the HTML directly.

| Keys | Orders |
| --- | --- |
| W / S or ↑ / ↓ | Raise or shorten sail: Furled, Half Sail, Full Sail. |
| A / D or ← / → | Turn to port or starboard. |
| Tab / Space | Select the next target / fire a broadside. Bring the target within range and abeam. |
| F | Switch between Round Shot and Chain Shot. The log button does the same. |
| E | Open the Harbour Exchange near an anchorage; press again to cast off. |
| R / Q | Spend 10 gold on emergency repairs / jettison up to three crates for a five-second burst of speed. |
| M | Mute or restore sound. |

## Charters and the royal pursuit

- Each port posts three charters every 90 seconds of sailing. Sign one at a time; switching abandons the old charter. For **Express Cargo**, carry the stated goods to the named port within 120 seconds. For **Pirate Bounty** or **Wreck Salvage**, sink the marked frigate or recover the marked chest. A gold ring on the chart marks your objective; payment is immediate.
- Gold Round Shot tears into the hull. Blue Chain Shot does less damage but slows its target by 55% for six seconds. A fresh hit resets the timer.
- Each shipyard refit has three tiers. **Expand Hold** adds 12 slots per tier (76 maximum). **Extra Cannons** adds one shot and 25% broadside power per tier. **Swift Sails** adds 12% sail efficiency per tier, increasing speed. Refits carry over in the same browser; staged screenshots ignore saved tiers.
- Two ships sunk raise infamy to II; four raise it to III and draw out a three-masted **Royal Flagship**. Sink her for 260 gold and four units of Gold Bullion; any bullion that will not fit is paid out in gold.
- Each market cycle, one port pays a 60% premium for one commodity, rounded to the nearest gold piece. Read the shortage notice before setting course.

## Source and ship's papers

The modules in `game/src/` handle the voyage loop, wind, ship models, sea and chart rendering, gunnery, fleet tactics, cargo, charters, instruments and sound. The game uses the bundled Three.js r170; all game assets are local.

`shots.json` lists four staged views. Each freezes the simulation and sets `window.__GAME_READY__` once the first frame is ready. Try `/?shot=broadside&seed=1` on the local server.

Run `node tools/verifyVoyageRules.mjs` to check voyage rules. With desktop Chrome, Python and Python Playwright installed, run `python -X utf8 tools/capture.py` to capture four 1280 × 720 JPEGs (262144 bytes maximum each), check controls and layout, and compare two builds by SHA-256. The capture tools are not runtime dependencies.

To build with the existing screenshots in PowerShell, run `$env:MAKEFUN_OUTPUT_DIR='out'; node main.ts`. The output contains `game/`, `screenshots/` and `dossier.json`. Without the variable the output defaults to `/output`. The badges above are for this README only.
