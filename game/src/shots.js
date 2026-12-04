// Starlight Surveyor — deterministic screenshot autopilot.
// Used only for the entry's screenshots: given a shot name it puts the
// game into a fixed, readable state, so every render is reproducible.
// It never runs during normal play.

import { logLine } from './world.js';

export function applyShot(state, shot) {
  if (shot === 'start') {
    state.status = 'title';
    state.time = 0;
    return;
  }

  if (shot === 'play') {
    state.status = 'playing';
    state.time = 142;
    state.ship.x = 560;
    state.ship.y = 300;
    state.ship.vx = 90;
    state.ship.vy = -30;
    state.ship.angle = -0.3;
    state.fuel = 78;
    state.hull = 84;
    state.ore = 14;
    state.data = 10;
    state.score = 525;
    state.surveyed = [true, true, false, true, false, false];
    state.canisters[0].taken = true;
    state.log = [];
    state.time = 96;
    logLine(state, 'Charted Aurelia — Golden dunes under a thin amber sky.');
    state.time = 118;
    logLine(state, 'Charted Kestrel — Teal seas, rich in rare ore veins.');
    state.time = 131;
    logLine(state, 'Fuel canister collected: +30 fuel.');
    state.time = 142;
    logLine(state, 'Charted Ochre — Rust-red canyons, warm and wind-scoured.');
    return;
  }

  if (shot === 'survey') {
    state.status = 'playing';
    state.time = 205;
    state.ship.x = 878;
    state.ship.y = 330;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.angle = 0.6;
    state.fuel = 64;
    state.hull = 84;
    state.ore = 14;
    state.data = 10;
    state.score = 525;
    state.surveyed = [true, true, false, true, false, false];
    state.surveyTarget = 2; // Lumen
    state.surveyProgress = 0.62;
    state.log = [];
    state.time = 96;
    logLine(state, 'Charted Aurelia — Golden dunes under a thin amber sky.');
    state.time = 142;
    logLine(state, 'Charted Ochre — Rust-red canyons, warm and wind-scoured.');
    state.time = 205;
    logLine(state, 'Surveying Lumen… hold E to finish the scan.');
    return;
  }

  if (shot === 'win') {
    state.status = 'won';
    state.time = 318;
    state.ship.x = 96;
    state.ship.y = 262;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.angle = Math.PI;
    state.fuel = 41;
    state.hull = 68;
    state.ore = 32;
    state.data = 46;
    state.score = 1025;
    state.best = 1025;
    state.surveyed = [true, true, true, true, true, true];
    state.log = [];
    state.time = 260;
    logLine(state, 'Charted Halcyon — A calm blue giant, the jewel of the survey.');
    state.time = 301;
    logLine(state, 'All six worlds charted! Dock at Meridian Station.');
    state.time = 318;
    logLine(state, 'Docked at Meridian Station. SURVEY COMPLETE!');
  }
}
