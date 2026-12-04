# Starlight Surveyor — make.fun entry

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/yyx5998/starlight-surveyor/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/yyx5998/starlight-surveyor/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**Competition:** best-space-exploration-game-20261204-1200 — "Make the best space
exploration game" ($175, top 50 share; opens 2026-12-04 20:00 Beijing,
deadline 2026-12-07 20:00 Beijing). See the competition on [make.fun](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

**What it is:** an original 2D space exploration game in plain HTML/CSS/JS. You
pilot a survey ship across a star map, chart 6 worlds, gather fuel, ore and
data, dodge asteroids, and dock home to win. Everything runs offline from
static files — no library, no network request, no sound file (the beeps are
synthesised with WebAudio).

## How to play

Open `game/index.html` in a desktop browser (Chrome), or serve the folder and
open http://localhost:8080:

```sh
node serve.ts
```

- **Thrust:** W / A / S / D or arrow keys.
- **Fly to a point:** click anywhere on the map (the ship flies there on its own).
- **Survey:** fly close to a world, then hold **E** for 1.2 seconds (a ring fills
  around the world) to chart it. Each world gives fuel, ore or data (+150 score).
- **Fuel canisters:** fly through the orange diamond canisters (+30 fuel).
- **Asteroids:** grey rocks drift across the map; a hit costs 16 hull and knocks
  the ship. Lose at hull 0 or fuel 0.
- **Win:** survey all 6 worlds, then dock at Meridian Station (the ring on the
  left) — "SURVEY COMPLETE!" shows your score and best score.
- **Pause:** P. **Mute:** M. **Restart:** Space or click on the title / win screen.

The HUD (top bar) shows fuel and hull bars, ore, data, score, worlds surveyed
(x/6) and mission time. The right-hand panel is the **ship's log** — every
survey, hit and pickup is written there with a time stamp.

## Files

| Path | What it is |
| --- | --- |
| `main.ts` | Node 22 entry point: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library. |
| `vendor/makefun-game.ts` | The kit's vendored library, copied unchanged. |
| `game/index.html` | The game page (1280×480 canvas, loads `src/*.js` as ES modules). |
| `game/src/config.js` | Map size, worlds, station, speeds, scoring — all the tuning. |
| `game/src/random.js` | Seeded RNG (mulberry32) — one seed, one fixed map. |
| `game/src/world.js` | Game state, physics, surveying, asteroids, canisters, log, win/lose. |
| `game/src/input.js` | Keyboard + mouse (click-to-fly), pause, mute. |
| `game/src/sound.js` | WebAudio bleeps only (thrust hum, survey chime, hit thud, win fanfare). |
| `game/src/render.js` | Canvas drawing: starfield, planets, ship, HUD, log panel, screens. |
| `game/src/shots.js` | Deterministic autopilot used only to stage the screenshots (`?shot=start\|play\|survey\|win&seed=20261204`). |
| `game/src/main.js` | Fixed 1/60 s loop, `?shot=`, sets `window.__shotReady`. |
| `serve.ts` | Tiny static server for local testing only (not part of the game). |
| `screenshots/` | 4 real renders of the game's own code, 1280×480 JPEG, ≤ 256 KiB each: start screen, mid-flight, surveying, win screen. See `shots.json` for the `?shot=` used for each. |
| `dossier.json` | Written by `main.ts` (see "Reproduce" below). |
| `LICENSE` | MIT. |
| `README.md` | This file. |
| `NOTES.md` | Design notes: what the game is, how the screenshots were made, determinism. |

## Reproduce

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/game/`, `out/screenshots/` and `out/dossier.json`. Run it twice:
the two runs write byte-identical files.
