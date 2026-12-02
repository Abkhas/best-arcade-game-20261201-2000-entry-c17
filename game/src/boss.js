// VOID REWIND — the boss. THE VOID KING is a black hole with a state
// machine, and every state is telegraphed: the player always sees what the
// boss will do next, with its own number. Three states, no surprises.

import { BOSS } from './config.js';

// PULL draws the comet toward the boss; DEVOUR eats a shard field and heals
// the boss by nothing — it only clears the board; SWEEP throws rocks across
// the field. Each state lasts its own seconds, then the next is announced.
export const BOSS_STATES = {
  PULL: { seconds: 6, next: 'DEVOUR' },
  DEVOUR: { seconds: 4, next: 'SWEEP' },
  SWEEP: { seconds: 5, next: 'PULL' },
};

export function createBoss() {
  return {
    x: BOSS.x,
    y: BOSS.y,
    r: BOSS.r,
    hp: 8,
    max: 8,
    state: 'PULL',
    stateSeconds: 0,
    next: 'DEVOUR',
  };
}

export function tickBoss(boss, dt) {
  boss.stateSeconds += dt;
  const def = BOSS_STATES[boss.state];
  if (boss.stateSeconds >= def.seconds) {
    boss.state = def.next;
    boss.next = BOSS_STATES[def.next].next;
    boss.stateSeconds = 0;
    return boss.state;
  }
  return null;
}

// A slingshot pass through the boss's corona damages it: one hit per pass,
// never per frame, so the damage number is honest.
export function bossHit(boss) {
  if (boss.hp <= 0) return 0;
  boss.hp -= 1;
  return 1;
}

export function bossHud(boss) {
  return {
    name: BOSS.name,
    hp: boss.hp,
    max: boss.max,
    state: boss.state,
    next: boss.next,
  };
}
