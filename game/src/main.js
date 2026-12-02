// VOID REWIND — main: the browser wiring. One animation frame at a time:
// read the keys, step the physics, walk the trail, tick the boss and the
// flares, and draw the screen. The game itself lives in the other modules;
// this file only connects them to the canvas and the keyboard.

import { SAVE, LEDGER, CANVAS, WAVES } from './config.js';
import { createState, collectShard, damageHull, nextWave } from './state.js';
import { gravityStep, slingshot, hitsCircle, rockHitCost } from './physics.js';
import { createWorld, startWave, tickFlares, tickRocks, waveName } from './world.js';
import { createTrail, recordFrame, startRewind, chainRewind, tickRewind } from './rewind.js';
import { createBoss, tickBoss, bossHit } from './boss.js';
import { KEYS, createInput, keyDown, keyUp, wasPressed, endFrame, tryBurst, tryLock, steer } from './input.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createState();
const world = createWorld(Date.now() % 2147483647);
const trail = createTrail();
const boss = createBoss();
const input = createInput();
let rewind = null;
let paused = false;
let mode = 'play';
let seconds = 0;

startWave(world, 1);

window.addEventListener('keydown', (e) => {
  if (e.code === KEYS.slingshot) e.preventDefault();
  keyDown(input, e.code);
});
window.addEventListener('keyup', (e) => keyUp(input, e.code));

// The HUD the renderer draws wants the save record's shape, so a live run
// is mapped into that shape every frame: same fields, live values.
function saveView() {
  const minutes = Math.floor(state.timerSeconds / 60);
  const secs = Math.floor(state.timerSeconds % 60);
  return {
    wave: state.wave,
    waves: 12,
    waveName: waveName(state.wave),
    score: state.score,
    best: state.best,
    runs: state.runs,
    lives: state.lives,
    shards: state.shards,
    hull: state.hull,
    rewindSeconds: rewind && rewind.active ? Math.max(0, rewind.seconds - rewind.elapsed) : SAVE.rewindSeconds,
    chain: state.chainCount,
    multiplier: state.multiplier,
    bossHp: boss.hp,
    bossMax: boss.max,
    timer: `${minutes}:${String(secs).padStart(2, '0')}`,
  };
}

function clampComet() {
  const c = state.comet;
  if (c.x < 8) { c.x = 8; c.vx = Math.abs(c.vx); }
  if (c.x > CANVAS.width - 8) { c.x = CANVAS.width - 8; c.vx = -Math.abs(c.vx); }
  if (c.y < 8) { c.y = 8; c.vy = Math.abs(c.vy); }
  if (c.y > CANVAS.height - 8) { c.y = CANVAS.height - 8; c.vy = -Math.abs(c.vy); }
}

function step(dt) {
  seconds += dt;
  state.timerSeconds += dt;
  const charge = steer(state.comet, input, dt);
  if (charge > 0) slingshot(state.comet, charge);
  if (wasPressed(input, KEYS.rewind)) {
    const started = startRewind(state, trail);
    if (started) rewind = started;
  }
  if (wasPressed(input, KEYS.chain)) chainRewind(state, rewind, seconds);
  if (wasPressed(input, KEYS.burst)) tryBurst(state, world);
  if (wasPressed(input, KEYS.lock)) tryLock(state);
  if (wasPressed(input, KEYS.pause)) paused = !paused;
  if (wasPressed(input, KEYS.restart) && state.over) {
    Object.assign(state, createState());
    Object.assign(boss, createBoss());
    startWave(world, 1);
    mode = 'play';
  }
  if (paused || state.over) {
    endFrame(input);
    return;
  }
  if (rewind && rewind.active) {
    const done = tickRewind(state, trail, rewind, dt);
    if (done) {
      state.lastRewindEnd = seconds;
      rewind = null;
      // The comet resumes from the oldest frame still on the trail.
      const first = trail.frames[0];
      if (first) {
        state.comet.x = first.x;
        state.comet.y = first.y;
        state.comet.angle = first.angle;
      }
    }
  } else {
    gravityStep(state.comet, dt);
    recordFrame(trail, state.comet);
  }
  clampComet();
  tickBoss(boss, dt);
  tickFlares(world, dt);
  tickRocks(world, dt);
  // Shards: a touch collects one. Rocks: a touch costs 15 hull and the
  // multiplier resets to x1 — the whole risk ledger, lost in one touch.
  for (const s of world.shards) {
    if (!s.taken && hitsCircle(state.comet.x, state.comet.y, s.x, s.y, 16)) {
      s.taken = true;
      collectShard(state);
    }
  }
  for (const r of world.rocks) {
    if (hitsCircle(state.comet.x, state.comet.y, r.x, r.y, r.r + 8)) {
      damageHull(state, rockHitCost(), 'ROCK HIT');
      state.multiplier = 1;
      r.x = 60 + Math.random() * 1160;
      r.y = 130 + Math.random() * 500;
    }
  }
  if (hitsCircle(state.comet.x, state.comet.y, boss.x, boss.y, boss.r + 10)) {
    if (bossHit(boss) > 0) {
      state.score += 500 * state.multiplier;
      state.multiplier = Math.min(19, state.multiplier + 1);
    }
  }
  if (world.shards.every((s) => s.taken)) {
    nextWave(state);
    if (state.wave > 12) {
      state.over = true;
      state.deathReason = 'THE FINAL ORBIT — CLEARED';
    } else {
      startWave(world, state.wave);
    }
  }
  if (state.over) mode = 'gameover';
  endFrame(input);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  step(dt);
  render(ctx, {
    mode: state.over ? 'gameover' : mode,
    save: saveView(),
    ledger: LEDGER,
    boss,
    world,
    comet: state.comet,
    trail,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
