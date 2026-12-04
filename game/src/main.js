// Starlight Surveyor — boot and main loop.
// Fixed 1/60 s steps, so the game plays the same on any machine.

import { CANVAS_H, CANVAS_W } from './config.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';
import { SoundFX } from './sound.js';
import { createGame, updateGame } from './world.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

let state = createGame();
const input = createInput(canvas);
const sfx = new SoundFX();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
}

function startPlaying() {
  if (state.status === 'title' || state.status === 'won' || state.status === 'lost') {
    const best = state.best;
    state = createGame();
    state.best = best;
    state.status = 'playing';
    state.log = [];
    // Seed the log so the panel is never empty once flying.
    state.log.push({ t: 0, text: 'Launched from Meridian Station. Chart six worlds.' });
    sfx.ensure();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    if (state.status === 'title' || state.status === 'won' || state.status === 'lost') {
      startPlaying();
    }
  }
  if (e.code === 'KeyP' && (state.status === 'playing' || state.status === 'paused')) {
    state.status = state.status === 'playing' ? 'paused' : 'playing';
    if (state.status === 'paused') sfx.stopThrustHum();
  }
  if (e.code === 'KeyM') {
    sfx.toggleMute();
  }
  if (e.code === 'KeyE' || e.code.startsWith('Arrow') || e.code.startsWith('Key')) {
    sfx.ensure();
  }
});

canvas.addEventListener('mousedown', () => {
  sfx.ensure();
  if (state.status === 'title' || state.status === 'won' || state.status === 'lost') {
    startPlaying();
  }
});

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
let firstFrame = true;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    // Live play: fixed 1/60 s steps. A ?shot= screenshot is a frozen
    // staged frame, so the simulation must not run and clear it.
    acc += dt;
    while (acc >= STEP) {
      updateGame(state, input, STEP, sfx);
      acc -= STEP;
    }
  }
  drawGame(ctx, state);
  input.endFrame();
  if (firstFrame) {
    firstFrame = false;
    // Screenshots wait on this flag; give the canvas one painted frame.
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
