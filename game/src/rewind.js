// VOID REWIND — the interlock. Time is a resource with its own price.
// [R] REWIND (20 shards) replays the last 5 seconds: the comet retraces its
// path, the shards of those 5 seconds are collected again, and the score
// earned in those 5 seconds is halved. [W] CHAIN (5 shards) stretches the
// rewind to 8 seconds and adds +1 chain for each rewind inside a 10-second
// window, up to ×3. Each has its own number on screen — cost, duration,
// chain — never one shared pool.

import { COSTS, REWIND } from './config.js';
import { canAfford, spendShards } from './state.js';

// The trail: the comet's positions for the last 8 seconds, at 60 frames a
// second. The rewind walks this trail backwards, frame by frame.
export function createTrail() {
  return { frames: [], max: REWIND.chainedSeconds * 60 };
}

export function recordFrame(trail, comet) {
  trail.frames.push({ x: comet.x, y: comet.y, angle: comet.angle });
  if (trail.frames.length > trail.max) trail.frames.shift();
}

// REWIND fires only when the comet can pay 20 shards and the trail holds at
// least one second of flight. It returns the rewind it started, or null.
export function startRewind(state, trail) {
  if (trail.frames.length < 60) return null;
  if (!canAfford(state, COSTS.rewind)) return null;
  spendShards(state, COSTS.rewind);
  state.rewinds += 1;
  // The window closes here: score and shards earned inside it are the ones
  // the rewind replays, so they are counted from this moment on.
  state.scoreInWindow = 0;
  state.shardsInWindow = 0;
  return {
    active: true,
    seconds: REWIND.baseSeconds,
    chained: false,
    elapsed: 0,
  };
}

// CHAIN fires only during a live rewind, costs 5 shards, stretches the
// rewind from 5 to 8 seconds, and adds +1 chain when the last rewind ended
// less than 10 seconds ago — up to ×3, never more.
export function chainRewind(state, rewind, nowSeconds) {
  if (!rewind || !rewind.active || rewind.chained) return null;
  if (!canAfford(state, COSTS.chain)) return null;
  spendShards(state, COSTS.chain);
  state.chains += 1;
  if (nowSeconds - state.lastRewindEnd < REWIND.chainWindowSeconds) {
    state.chainCount = Math.min(REWIND.chainMax, state.chainCount + 1);
  } else {
    state.chainCount = 1;
  }
  rewind.seconds = REWIND.chainedSeconds;
  rewind.chained = true;
  return rewind;
}

// One rewind step: walk the trail backwards. When the rewind ends, the
// shards of the window are collected again (double-counted) and the score
// of the window is halved — the price of turning back time.
export function tickRewind(state, trail, rewind, dt) {
  if (!rewind || !rewind.active) return null;
  rewind.elapsed += dt;
  const step = Math.round(dt * 60);
  for (let i = 0; i < step; i++) trail.frames.pop();
  if (rewind.elapsed >= rewind.seconds || trail.frames.length === 0) {
    rewind.active = false;
    const again = state.shardsInWindow;
    state.shards += again;
    const halved = Math.floor(state.scoreInWindow * REWIND.scoreHalved);
    state.score -= state.scoreInWindow - halved;
    state.scoreInWindow = 0;
    state.shardsInWindow = 0;
    return { shardsRecollected: again, scoreKept: halved };
  }
  return null;
}

export function rewindHud(state) {
  return {
    cost: COSTS.rewind,
    chainCost: COSTS.chain,
    chain: state.chainCount,
    chainMax: REWIND.chainMax,
  };
}
