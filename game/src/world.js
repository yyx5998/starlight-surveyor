// Starlight Surveyor — the game world: state, physics, surveying,
// pickups, asteroid hits, winning and losing. Rendering lives in render.js;
// this file only decides what happens, never how it looks.

import {
  ASTEROID_COUNT,
  ASTEROID_DAMAGE,
  ASTEROID_KNOCK,
  CANISTER_COUNT,
  CANISTER_FUEL,
  DOCK_RANGE,
  FUEL_DRAIN,
  HUD_H,
  PLAY_H,
  PLAY_W,
  SEED,
  SHIP,
  STAR_COUNT,
  STATION,
  SURVEY_RANGE,
  SURVEY_SCORE,
  SURVEY_TIME,
  THRUST_DRAIN,
  WORLDS,
} from './config.js';
import { mulberry32, range } from './random.js';

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return m + ':' + s;
}

function scatterStars(rng) {
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: range(rng, 0, PLAY_W),
      y: range(rng, HUD_H, HUD_H + PLAY_H),
      r: range(rng, 0.5, 1.9),
      twinkle: range(rng, 0, Math.PI * 2),
      bright: range(rng, 0.35, 1),
    });
  }
  return stars;
}

function scatterAsteroids(rng) {
  const rocks = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const angle = range(rng, 0, Math.PI * 2);
    const speed = range(rng, 12, 30);
    rocks.push({
      x: range(rng, 140, PLAY_W - 40),
      y: range(rng, HUD_H + 40, HUD_H + PLAY_H - 40),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: range(rng, 12, 21),
      spin: range(rng, -0.9, 0.9),
      rot: range(rng, 0, Math.PI * 2),
      hitCooldown: 0,
    });
  }
  return rocks;
}

function scatterCanisters(rng) {
  const cans = [];
  let guard = 0;
  while (cans.length < CANISTER_COUNT && guard < 400) {
    guard++;
    const x = range(rng, 150, PLAY_W - 50);
    const y = range(rng, HUD_H + 50, HUD_H + PLAY_H - 50);
    // Keep canisters clear of worlds and the station so they are findable.
    const nearWorld = WORLDS.some((w) => Math.hypot(w.x - x, w.y - y) < w.radius + 55);
    const nearStation = Math.hypot(STATION.x - x, STATION.y - y) < 80;
    if (nearWorld || nearStation) continue;
    cans.push({ x, y, taken: false, pulse: range(rng, 0, Math.PI * 2) });
  }
  return cans;
}

export function createGame() {
  const rng = mulberry32(SEED);
  const best = Number(window.localStorage?.getItem('starlight-surveyor-best') || 0) || 0;
  return {
    status: 'title', // title | playing | paused | won | lost
    time: 0,
    ship: { x: 150, y: 262, vx: 0, vy: 0, angle: 0 },
    fuel: 100,
    hull: 100,
    ore: 0,
    data: 0,
    score: 0,
    surveyed: WORLDS.map(() => false),
    surveyTarget: -1,
    surveyProgress: 0,
    surveyTickAt: 0,
    canisters: scatterCanisters(rng),
    asteroids: scatterAsteroids(rng),
    stars: scatterStars(rng),
    log: [],
    best,
    loseReason: '',
  };
}

export function logLine(state, text) {
  state.log.push({ t: state.time, text });
  if (state.log.length > 40) state.log.shift();
}

export function surveyedCount(state) {
  return state.surveyed.filter(Boolean).length;
}

export function allSurveyed(state) {
  return state.surveyed.every(Boolean);
}

function nearestWorldInRange(state) {
  let bestIdx = -1;
  let bestDist = SURVEY_RANGE;
  WORLDS.forEach((w, i) => {
    if (state.surveyed[i]) return;
    const d = Math.hypot(w.x - state.ship.x, w.y - state.ship.y) - w.radius;
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  });
  return bestIdx;
}

function finishSurvey(state, sfx) {
  const i = state.surveyTarget;
  const world = WORLDS[i];
  state.surveyed[i] = true;
  state.surveyTarget = -1;
  state.surveyProgress = 0;
  state.score += SURVEY_SCORE;
  state.fuel = Math.min(100, state.fuel + world.reward.fuel);
  state.ore += world.reward.ore;
  state.data += world.reward.data;
  logLine(state, 'Charted ' + world.name + ' — ' + world.note);
  if (world.reward.fuel) logLine(state, '+' + world.reward.fuel + ' fuel from ' + world.name);
  if (world.reward.ore) logLine(state, '+' + world.reward.ore + ' ore from ' + world.name);
  if (world.reward.data) logLine(state, '+' + world.reward.data + ' data from ' + world.name);
  if (allSurveyed(state)) {
    logLine(state, 'All six worlds charted! Dock at Meridian Station.');
  }
  if (sfx) sfx.surveyDone();
}

function dockCheck(state, sfx) {
  const d = Math.hypot(STATION.x - state.ship.x, STATION.y - state.ship.y);
  if (d < DOCK_RANGE && allSurveyed(state)) {
    state.status = 'won';
    const finalScore = state.score + Math.round(state.fuel) + Math.round(state.hull);
    state.score = finalScore;
    if (finalScore > state.best) {
      state.best = finalScore;
      try {
        window.localStorage.setItem('starlight-surveyor-best', String(finalScore));
      } catch (e) {}
    }
    logLine(state, 'Docked at Meridian Station. SURVEY COMPLETE!');
    if (sfx) sfx.win();
  }
}

function lose(state, reason, sfx) {
  state.status = 'lost';
  state.loseReason = reason;
  logLine(state, 'Mission lost: ' + reason);
  if (sfx) sfx.lose();
}

// One fixed step of the simulation. `input` is the object from input.js.
export function updateGame(state, input, dt, sfx) {
  if (state.status !== 'playing') return;

  state.time += dt;
  state.fuel = Math.max(0, state.fuel - FUEL_DRAIN * dt);

  const ship = state.ship;
  const thrust = input.thrustVector();
  let thrusting = thrust.x !== 0 || thrust.y !== 0;

  // Click-to-fly: steer gently toward the clicked point until we arrive.
  if (!thrusting && input.clickTarget) {
    const dx = input.clickTarget.x - ship.x;
    const dy = input.clickTarget.y - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 12) {
      input.clickTarget = null;
    } else {
      thrust.x = dx / dist;
      thrust.y = dy / dist;
      thrusting = true;
    }
  }

  if (thrusting) {
    ship.vx += thrust.x * SHIP.thrust * dt;
    ship.vy += thrust.y * SHIP.thrust * dt;
    state.fuel = Math.max(0, state.fuel - THRUST_DRAIN * dt);
    ship.angle = Math.atan2(thrust.y, thrust.x);
    if (sfx) sfx.startThrustHum();
  } else if (sfx) {
    sfx.stopThrustHum();
  }

  // Drag and speed cap.
  const damp = Math.exp(-SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Bounce softly off the edges of the flyable strip.
  if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > PLAY_W - SHIP.radius) { ship.x = PLAY_W - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < HUD_H + SHIP.radius) { ship.y = HUD_H + SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > HUD_H + PLAY_H - SHIP.radius) { ship.y = HUD_H + PLAY_H - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Asteroids drift, wrap around, and hurt on contact (once a second).
  for (const rock of state.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.spin * dt;
    rock.hitCooldown = Math.max(0, rock.hitCooldown - dt);
    if (rock.x < -30) rock.x = PLAY_W + 30;
    if (rock.x > PLAY_W + 30) rock.x = -30;
    if (rock.y < HUD_H - 30) rock.y = HUD_H + PLAY_H + 30;
    if (rock.y > HUD_H + PLAY_H + 30) rock.y = HUD_H - 30;
    const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    if (d < rock.radius + SHIP.radius && rock.hitCooldown <= 0) {
      rock.hitCooldown = 1;
      state.hull = Math.max(0, state.hull - ASTEROID_DAMAGE);
      const push = Math.atan2(ship.y - rock.y, ship.x - rock.x);
      ship.vx += Math.cos(push) * ASTEROID_KNOCK;
      ship.vy += Math.sin(push) * ASTEROID_KNOCK;
      logLine(state, 'Asteroid strike! Hull -' + ASTEROID_DAMAGE + '.');
      if (sfx) sfx.hit();
    }
  }

  // Fuel canisters: fly through one to pick it up.
  for (const can of state.canisters) {
    if (can.taken) continue;
    can.pulse += dt * 3;
    const d = Math.hypot(can.x - ship.x, can.y - ship.y);
    if (d < SHIP.radius + 14) {
      can.taken = true;
      state.fuel = Math.min(100, state.fuel + CANISTER_FUEL);
      state.score += 25;
      logLine(state, 'Fuel canister collected: +' + CANISTER_FUEL + ' fuel.');
      if (sfx) sfx.pickup();
    }
  }

  // Surveying: hold E beside an uncharted world and the ring fills.
  const near = nearestWorldInRange(state);
  if (near >= 0 && input.isDown('KeyE')) {
    if (state.surveyTarget !== near) {
      state.surveyTarget = near;
      state.surveyProgress = 0;
    }
    state.surveyProgress += dt / SURVEY_TIME;
    if (state.time - state.surveyTickAt > 0.3) {
      state.surveyTickAt = state.time;
      if (sfx) sfx.surveyTick();
    }
    if (state.surveyProgress >= 1) {
      finishSurvey(state, sfx);
    }
  } else {
    state.surveyTarget = -1;
    state.surveyProgress = 0;
  }

  dockCheck(state, sfx);

  if (state.hull <= 0) {
    lose(state, 'hull destroyed by asteroids', sfx);
  } else if (state.fuel <= 0) {
    lose(state, 'out of fuel, drifting in the dark', sfx);
  }
}
