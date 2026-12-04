// Starlight Surveyor — configuration and map data.
// Everything on the map is fixed by hand here; the seeded RNG in random.js
// only scatters the starfield, the drifting asteroids and the fuel canisters.

export const CANVAS_W = 1280;
export const CANVAS_H = 480;
export const HUD_H = 44;
export const LOG_W = 264;
export const PLAY_W = CANVAS_W - LOG_W; // 1016 — the flyable strip on the left
export const PLAY_H = CANVAS_H - HUD_H; // 436
export const SEED = 20261204;

export const SHIP = {
  radius: 10,
  thrust: 170, // px per second squared
  maxSpeed: 235,
  drag: 0.55, // exponential velocity damping per second
  turnRate: 5.2,
};

export const SURVEY_RANGE = 82;
export const SURVEY_TIME = 1.2; // seconds holding E beside a world
export const SURVEY_SCORE = 150;
export const CANISTER_FUEL = 30;
export const ASTEROID_DAMAGE = 16;
export const ASTEROID_KNOCK = 130;
export const FUEL_DRAIN = 0.35; // per second, just keeping the lights on
export const THRUST_DRAIN = 1.1; // extra fuel burn per second while thrusting
export const DOCK_RANGE = 58;

export const STATION = {
  name: 'Meridian Station',
  x: 72,
  y: 262,
  radius: 17,
};

// The six worlds. Each one hands out a different mix of supplies when charted.
export const WORLDS = [
  { name: 'Aurelia', x: 828, y: 148, radius: 26, color: '#f2c14e', ring: '#8a6a1d', reward: { fuel: 25, ore: 0, data: 6 }, note: 'Golden dunes under a thin amber sky.' },
  { name: 'Kestrel', x: 618, y: 338, radius: 22, color: '#3ec8a7', ring: '#14604f', reward: { fuel: 0, ore: 14, data: 4 }, note: 'Teal seas, rich in rare ore veins.' },
  { name: 'Lumen', x: 928, y: 366, radius: 20, color: '#a78bfa', ring: '#4c3480', reward: { fuel: 0, ore: 0, data: 20 }, note: 'A violet world that hums with old signals.' },
  { name: 'Ochre', x: 428, y: 138, radius: 24, color: '#f0883e', ring: '#7a3c12', reward: { fuel: 20, ore: 8, data: 0 }, note: 'Rust-red canyons, warm and wind-scoured.' },
  { name: 'Nadir', x: 296, y: 352, radius: 18, color: '#f472b6', ring: '#7c2d52', reward: { fuel: 0, ore: 4, data: 16 }, note: 'Rose-coloured ice at the edge of the chart.' },
  { name: 'Halcyon', x: 756, y: 252, radius: 30, color: '#38bdf8', ring: '#155e7d', reward: { fuel: 15, ore: 10, data: 10 }, note: 'A calm blue giant, the jewel of the survey.' },
];

export const ASTEROID_COUNT = 8;
export const CANISTER_COUNT = 5;
export const STAR_COUNT = 150;

export const BEST_KEY = 'starlight-surveyor-best';
