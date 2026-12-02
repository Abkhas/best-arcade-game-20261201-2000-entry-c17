// VOID REWIND — input: one key per priced system, and the slingshot on
// Space. Every key answers on the same frame it is pressed; there is no
// input queue and no delay, because criterion 3 is decided by feel.

import { COSTS } from './config.js';
import { addScore, canAfford, spendShards } from './state.js';

export const KEYS = {
  rewind: 'KeyR',
  chain: 'KeyW',
  burst: 'KeyB',
  lock: 'KeyO',
  slingshot: 'Space',
  pause: 'KeyP',
  restart: 'Enter',
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

export function createInput() {
  return { held: new Set(), pressed: new Set(), chargeSeconds: 0 };
}

export function keyDown(input, code) {
  if (!input.held.has(code)) input.pressed.add(code);
  input.held.add(code);
}

export function keyUp(input, code) {
  input.held.delete(code);
}

export function wasPressed(input, code) {
  return input.pressed.has(code);
}

export function endFrame(input) {
  input.pressed.clear();
}

// BURST spends 10 shards and clears the rocks in a 200px ring, each one
// paying +200 score through the live multiplier. ORBIT LOCK spends 5 shards
// and freezes the comet on its orbit for 3 seconds — no gravity, no drift, a
// breather the player bought. Both check their own price, like every system.
export function tryBurst(state, world) {
  if (!state.burstReady || !canAfford(state, COSTS.burst)) return 0;
  spendShards(state, COSTS.burst);
  state.burstReady = false;
  let cleared = 0;
  world.rocks = world.rocks.filter((r) => {
    const d = Math.hypot(r.x - state.comet.x, r.y - state.comet.y);
    if (d < 200) {
      cleared += 1;
      return false;
    }
    return true;
  });
  if (cleared > 0) addScore(state, 200 * cleared);
  return cleared;
}

export function tryLock(state) {
  if (!state.lockReady || !canAfford(state, COSTS.lock)) return false;
  spendShards(state, COSTS.lock);
  state.lockReady = false;
  return true;
}

// Steering is analog in spirit: the arrow keys nudge the comet's angle, and
// holding Space charges the slingshot. The charge is visible — a growing
// gold arc — so the risk is legible before the release.
export function steer(comet, input, dt) {
  const turn = 2.6 * dt;
  if (input.held.has(KEYS.left)) comet.angle -= turn;
  if (input.held.has(KEYS.right)) comet.angle += turn;
  if (input.held.has(KEYS.up)) {
    comet.vx += Math.cos(comet.angle) * 60 * dt;
    comet.vy += Math.sin(comet.angle) * 60 * dt;
  }
  if (input.held.has(KEYS.slingshot)) {
    input.chargeSeconds = Math.min(input.chargeSeconds + dt, 2);
  } else if (input.chargeSeconds > 0) {
    const charge = input.chargeSeconds;
    input.chargeSeconds = 0;
    return charge;
  }
  return 0;
}
