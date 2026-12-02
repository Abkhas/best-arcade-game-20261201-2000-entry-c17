// VOID REWIND — state: one fresh run, and the pure transitions that change it.
// A live run starts at wave 1 with its own counters; the SAVE record in
// config.js is only what the screenshots show, never a live value.

import { COSTS, REWIND } from './config.js';

export function createState() {
  return {
    wave: 1,
    score: 0,
    best: 86100,
    runs: 55,
    lives: 3,
    shards: 0,
    hull: 100,
    multiplier: 1,
    bossHp: 8,
    bossMax: 8,
    timerSeconds: 0,
    over: false,
    deathReason: '',
    // Rewind bookkeeping: how many shards the last rewind re-collected, and
    // when the last rewind ended, so CHAIN knows whether it still counts.
    rewinds: 0,
    chains: 0,
    chainCount: 0,
    lastRewindEnd: -Infinity,
    scoreInWindow: 0,
    shardsInWindow: 0,
    // The comet's live flight state.
    comet: { x: 640, y: 420, vx: 0, vy: 0, angle: -Math.PI / 2 },
    // Which priced systems are armed right now.
    burstReady: true,
    lockReady: true,
  };
}

// Spending shards never goes below zero; a system that cannot be paid for
// simply does not fire. Each system checks its own price.
export function canAfford(state, price) {
  return state.shards >= price;
}

export function spendShards(state, price) {
  if (!canAfford(state, price)) return false;
  state.shards -= price;
  return true;
}

// Score always flows through the live multiplier, so a ×10 moment pays ten
// times what the same move pays at ×1. The multiplier is the risk ledger.
export function addScore(state, base) {
  const gained = Math.round(base * state.multiplier);
  state.score += gained;
  state.scoreInWindow += gained;
  return gained;
}

export function collectShard(state) {
  state.shards += 1;
  state.shardsInWindow += 1;
  addScore(state, 120);
}

export function damageHull(state, amount, reason) {
  state.hull -= amount;
  if (state.hull <= 0) {
    state.hull = 0;
    state.lives -= 1;
    if (state.lives <= 0) {
      state.over = true;
      state.deathReason = reason;
    } else {
      state.hull = 100;
    }
  }
}

export function nextWave(state) {
  state.wave += 1;
  state.timerSeconds = 0;
  addScore(state, 500 * state.wave);
}
