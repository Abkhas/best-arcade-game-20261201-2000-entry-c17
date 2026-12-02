// VOID REWIND — physics: the orbit slingshot, in plain arithmetic.
// The comet is pulled toward the nearest planet, flung by its own thrust,
// and dies to rocks and planets it touches. Nothing here touches the DOM.

import { CANVAS, PLANETS } from './config.js';

export function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

export function nearestPlanet(x, y) {
  let best = PLANETS[0];
  let bestD = Infinity;
  for (const p of PLANETS) {
    const d = distance(x, y, p.x, p.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { planet: best, distance: bestD };
}

// One gravity step: pull toward the nearest planet, capped so the comet
// cannot be slung off the screen in a single frame.
export function gravityStep(comet, dt) {
  const { planet, distance: d } = nearestPlanet(comet.x, comet.y);
  const pull = 26000 / Math.max(d * d, 9000);
  const a = angleTo(comet.x, comet.y, planet.x, planet.y);
  comet.vx += Math.cos(a) * pull * dt;
  comet.vy += Math.sin(a) * pull * dt;
  const speed = Math.hypot(comet.vx, comet.vy);
  const max = 520;
  if (speed > max) {
    comet.vx = (comet.vx / speed) * max;
    comet.vy = (comet.vy / speed) * max;
  }
  comet.x += comet.vx * dt;
  comet.y += comet.vy * dt;
  comet.angle = Math.atan2(comet.vy, comet.vx);
}

// The slingshot: hold to charge, release to fling. The charge is the risk —
// a long charge pays a long flight, and a long flight crosses more rocks.
export function slingshot(comet, chargeSeconds) {
  const power = 140 + Math.min(chargeSeconds, 2) * 190;
  comet.vx += Math.cos(comet.angle) * power;
  comet.vy += Math.sin(comet.angle) * power;
}

export function hitsCircle(x, y, cx, cy, r) {
  return distance(x, y, cx, cy) < r;
}

export function insideField(x, y) {
  return x > 8 && x < CANVAS.width - 8 && y > 8 && y < CANVAS.height - 8;
}

// A rock hit costs hull and resets the multiplier to ×1: the whole risk
// ledger, lost in one touch. That is the reason every death has.
export function rockHitCost() {
  return 15;
}
