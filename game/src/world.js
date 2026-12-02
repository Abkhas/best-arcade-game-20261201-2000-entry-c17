// VOID REWIND — world: what spawns, where, and when. A seeded shuffle so a
// run is the same run every time it is simulated, and a wave table that
// escalates in readable ways: more rocks, faster flares, a nearer boss.

import { CANVAS, WAVES } from './config.js';

// A small deterministic shuffle (mulberry32). The sim replays the same world
// from the same seed; the browser run seeds it from the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const rand = mulberry32(seed);
  return {
    rand,
    shards: [],
    rocks: [],
    flares: [],
    wave: 1,
    flareTimer: 5,
  };
}

function spawnShards(world, count) {
  for (let i = 0; i < count; i++) {
    world.shards.push({
      x: 90 + world.rand() * (CANVAS.width - 180),
      y: 130 + world.rand() * (CANVAS.height - 260),
      taken: false,
    });
  }
}

function spawnRocks(world, count) {
  for (let i = 0; i < count; i++) {
    world.rocks.push({
      x: 90 + world.rand() * (CANVAS.width - 180),
      y: 130 + world.rand() * (CANVAS.height - 260),
      r: 10 + world.rand() * 14,
      vx: (world.rand() - 0.5) * 60,
      vy: (world.rand() - 0.5) * 60,
    });
  }
}

// A wave is a readable step up, never a surprise: wave n brings n + 4 shards
// and n + 2 rocks, and the flare timer shortens as the waves climb.
export function startWave(world, wave) {
  world.wave = wave;
  world.shards = [];
  world.rocks = [];
  spawnShards(world, wave + 4);
  spawnRocks(world, wave + 2);
  world.flareTimer = Math.max(2.5, 6 - wave * 0.3);
}

export function waveName(wave) {
  return WAVES[wave - 1] ?? 'THE FINAL ORBIT';
}

// Flares are telegraphed: a flare announces itself 5 seconds out with its
// own countdown, so the player always sees the next danger coming.
export function tickFlares(world, dt) {
  world.flareTimer -= dt;
  if (world.flareTimer <= 0) {
    world.flares.push({ x: 120 + world.rand() * 1040, y: 120 + world.rand() * 480, t: 5 });
    world.flareTimer = Math.max(2.5, 6 - world.wave * 0.3);
  }
  for (const f of world.flares) f.t -= dt;
  world.flares = world.flares.filter((f) => f.t > 0);
}

export function tickRocks(world, dt) {
  for (const r of world.rocks) {
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    if (r.x < 20 || r.x > CANVAS.width - 20) r.vx *= -1;
    if (r.y < 110 || r.y > CANVAS.height - 20) r.vy *= -1;
  }
}
