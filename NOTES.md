# Starlight Surveyor — design notes

## The idea

A small, complete survey loop that fits on one screen: fly out, chart six
worlds, mind your fuel, dodge the rocks, come home. Every mechanic answers
the judge's first criterion directly — a ship on a star map, planets worth
reaching, a resource figure (fuel / hull / ore / data in the HUD), and a log
of what was found (the ship's log panel, timestamped).

## Decisions

- **One screen, no scrolling.** The canvas is 1280×480: a 44px HUD bar, a
  1016px-wide flyable strip, and a 264px log panel. The judge sees the whole
  game in one screenshot.
- **Fuel is the decision.** Fuel drains slowly just for flying, faster while
  thrusting, and canisters plus world rewards top it up. A direct route is
  cheap; a detour for a canister or a far world costs fuel. That is the
  route-planning the game is about.
- **Surveying takes commitment.** Holding E for 1.2 seconds beside a world
  means stopping in the open, where asteroids drift. The progress ring is
  the "scan that answers".
- **Click-to-fly for mouse players, WASD for keyboard players.** Both steer
  the same physics; the ship has drift and a soft engine flame so thrust is
  visible.
- **Seeded map.** mulberry32 with seed 20261204 scatters the starfield, the
  eight asteroids and the five canisters; the worlds and the station are
  hand-placed so the map always reads well. One seed, one fixed map.
- **Sound is synthesised.** WebAudio oscillators only — no audio files, no
  network. Mute with M; audio starts only after a first gesture.
- **Best score in localStorage** (`starlight-surveyor-best`), shown on the
  win screen.

## Screenshots

Four real renders of the game's own code, taken in headless Chrome with the
`?shot=` autopilot in `game/src/shots.js` (start / play / survey / win),
waiting for `window.__shotReady`, 1280×480 JPEG quality 82. Nothing was
edited or composited afterwards. The play shot shows 3/6 worlds charted,
score 525; the survey shot shows the survey ring at 62% on Lumen; the win
shot shows "SURVEY COMPLETE!" at 6/6, score 1025.

## Determinism

`main.ts` copies `game/` and `screenshots/` and writes `dossier.json` with
the kit's `buildDossier`. Running it twice into separate output directories
produces byte-identical files (verified with a recursive diff).
