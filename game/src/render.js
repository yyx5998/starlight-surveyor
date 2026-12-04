// Starlight Surveyor — everything the player sees, drawn on one canvas.
// Layout: a HUD bar across the top (44px), the flyable star map on the
// left (1016px wide), and the ship's log panel on the right (264px).

import {
  CANVAS_H,
  CANVAS_W,
  DOCK_RANGE,
  HUD_H,
  LOG_W,
  PLAY_H,
  PLAY_W,
  SHIP,
  STATION,
  SURVEY_RANGE,
  WORLDS,
} from './config.js';
import { formatTime, surveyedCount } from './world.js';

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  ctx.fillStyle = '#e8eefc';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + h / 2 + 0.5);
}

function drawStars(ctx, state, time) {
  for (const s of state.stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 1.4 + s.twinkle);
    ctx.globalAlpha = s.bright * tw;
    ctx.fillStyle = '#cdd8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWorlds(ctx, state) {
  WORLDS.forEach((w, i) => {
    const done = state.surveyed[i];
    // Soft glow.
    const glow = ctx.createRadialGradient(w.x, w.y, w.radius * 0.4, w.x, w.y, w.radius * 2.1);
    glow.addColorStop(0, w.color + '44');
    glow.addColorStop(1, w.color + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 2.1, 0, Math.PI * 2);
    ctx.fill();
    // Planet body with a couple of surface bands.
    ctx.fillStyle = w.color;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(w.x, w.y - w.radius * 0.25, w.radius * 0.85, w.radius * 0.22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w.x, w.y + w.radius * 0.35, w.radius * 0.7, w.radius * 0.18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Orbit ring.
    ctx.strokeStyle = w.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    // Name label.
    ctx.fillStyle = '#dfe7ff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(w.name, w.x, w.y + w.radius + 11);
    if (done) {
      ctx.fillStyle = '#7ee2a8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('✓ CHARTED', w.x, w.y + w.radius + 26);
    }
    // Survey progress ring while the player holds E nearby.
    if (state.surveyTarget === i && state.surveyProgress > 0) {
      ctx.strokeStyle = '#7ee2a8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius + 14, -Math.PI / 2, -Math.PI / 2 + state.surveyProgress * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#7ee2a8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('SURVEYING ' + Math.round(state.surveyProgress * 100) + '%', w.x, w.y - w.radius - 24);
    }
  });
}

function drawStation(ctx, state) {
  const x = STATION.x;
  const y = STATION.y;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, STATION.radius + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(x, y, STATION.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('MERIDIAN', x, y + STATION.radius + 12);
  ctx.fillText('STATION', x, y + STATION.radius + 27);
  if (state.surveyed.every(Boolean) && state.status === 'playing') {
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#7ee2a8';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('◀ DOCK HERE', x + 105, y - 6);
    ctx.globalAlpha = 1;
  }
}

function drawCanisters(ctx, state) {
  for (const can of state.canisters) {
    if (can.taken) continue;
    const s = 9 + 2 * Math.sin(can.pulse);
    ctx.save();
    ctx.translate(can.x, can.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = '#ffedd5';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
  }
}

function drawAsteroids(ctx, state) {
  for (const rock of state.asteroids) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.rot);
    ctx.fillStyle = '#8b93a5';
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const r = rock.radius * (0.82 + 0.18 * Math.sin(k * 2.7 + rock.radius));
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(-rock.radius * 0.25, -rock.radius * 0.2, rock.radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawShip(ctx, state) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Engine flame when moving fast.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > 40) {
    const flame = 10 + (speed / 235) * 14 + Math.random() * 4;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-SHIP.radius, 5);
    ctx.lineTo(-SHIP.radius - flame, 0);
    ctx.lineTo(-SHIP.radius, -5);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a slim dart.
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.moveTo(SHIP.radius + 5, 0);
  ctx.lineTo(-SHIP.radius, 8);
  ctx.lineTo(-SHIP.radius + 4, 0);
  ctx.lineTo(-SHIP.radius, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Survey range hint when a world is close.
  const near = WORLDS.findIndex((w, i) => !state.surveyed[i] && Math.hypot(w.x - ship.x, w.y - ship.y) - w.radius < SURVEY_RANGE);
  if (near >= 0 && state.status === 'playing') {
    ctx.strokeStyle = 'rgba(126,226,168,0.7)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(WORLDS[near].x, WORLDS[near].y, WORLDS[near].radius + SURVEY_RANGE - 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7ee2a8';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Hold E to survey ' + WORLDS[near].name, 14, CANVAS_H - 10);
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = '#0b1226';
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, HUD_H - 1, CANVAS_W, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦ STARLIGHT SURVEYOR', 12, HUD_H / 2);
  bar(ctx, 232, 13, 130, 18, state.fuel / 100, state.fuel < 25 ? '#ef4444' : '#f59e0b', 'FUEL ' + Math.round(state.fuel));
  bar(ctx, 372, 13, 130, 18, state.hull / 100, state.hull < 30 ? '#ef4444' : '#22c55e', 'HULL ' + Math.round(state.hull));
  ctx.fillStyle = '#e8eefc';
  ctx.font = '13px sans-serif';
  ctx.fillText('⛏ ORE ' + state.ore, 516, HUD_H / 2);
  ctx.fillText('◈ DATA ' + state.data, 596, HUD_H / 2);
  ctx.fillText('★ ' + state.score, 686, HUD_H / 2);
  ctx.fillText('WORLDS ' + surveyedCount(state) + '/6', 766, HUD_H / 2);
  ctx.fillText('⏱ ' + formatTime(state.time), 866, HUD_H / 2);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.fillText('P pause · M mute', 966, HUD_H / 2);
}

function drawLog(ctx, state) {
  const x0 = PLAY_W;
  ctx.fillStyle = '#0a0f1e';
  ctx.fillRect(x0, HUD_H, LOG_W, PLAY_H);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x0, HUD_H, 1, PLAY_H);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText("SHIP'S LOG", x0 + 12, HUD_H + 10);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x0 + 12, HUD_H + 30, LOG_W - 24, 1);
  ctx.font = '12px sans-serif';
  const entries = state.log.slice(-10);
  let cursorY = HUD_H + 42;
  entries.forEach((entry) => {
    const y = cursorY;
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('[' + formatTime(entry.t) + ']', x0 + 12, y);
    ctx.fillStyle = '#cbd5e1';
    // Wrap long lines at the panel edge, advancing by wrapped line count.
    // The timestamp sits on its own line; the text starts below it.
    const words = entry.text.split(' ');
    let line = '';
    let lineY = y + 14;
    for (const word of words) {
      if (ctx.measureText(line + word).width > LOG_W - 24 && line) {
        ctx.fillText(line, x0 + 12, lineY);
        line = '';
        lineY += 14;
      }
      line += word + ' ';
    }
    ctx.fillText(line, x0 + 12, lineY);
    cursorY = lineY + 18;
  });
  if (state.log.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.fillText('No entries yet. Fly out', x0 + 12, HUD_H + 42);
    ctx.fillText('and chart a world.', x0 + 12, HUD_H + 58);
  }
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(3,7,18,0.72)';
  ctx.fillRect(0, HUD_H, PLAY_W, PLAY_H);
  ctx.fillStyle = accent;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, PLAY_W / 2, HUD_H + PLAY_H / 2 - 52);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '15px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, PLAY_W / 2, HUD_H + PLAY_H / 2 - 8 + i * 26);
  });
}

export function drawGame(ctx, state) {
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawStars(ctx, state, state.time);
  drawWorlds(ctx, state);
  drawStation(ctx, state);
  drawCanisters(ctx, state);
  drawAsteroids(ctx, state);
  if (state.status !== 'title') drawShip(ctx, state);
  drawHud(ctx, state);
  drawLog(ctx, state);

  if (state.status === 'title') {
    overlay(ctx, 'STARLIGHT SURVEYOR', [
      'Chart all six worlds, then dock at Meridian Station.',
      'WASD / arrows to thrust · click to fly · hold E to survey',
      'Orange diamonds are fuel · grey rocks hurt · P pauses · M mutes',
      'Click or press Space to launch',
    ], '#7dd3fc');
  } else if (state.status === 'paused') {
    overlay(ctx, 'PAUSED', ['Press P to keep flying.', 'M toggles sound.'], '#fbbf24');
  } else if (state.status === 'won') {
    overlay(ctx, 'SURVEY COMPLETE!', [
      'All six worlds charted. Meridian Station welcomes you home.',
      'Score: ' + state.score + '   ·   Best: ' + state.best,
      'Press Space or click to fly again.',
    ], '#7ee2a8');
  } else if (state.status === 'lost') {
    overlay(ctx, 'MISSION LOST', [
      state.loseReason,
      'Score: ' + state.score + '   ·   Worlds charted: ' + surveyedCount(state) + '/6',
      'Press Space or click to try again.',
    ], '#f87171');
  }
}
