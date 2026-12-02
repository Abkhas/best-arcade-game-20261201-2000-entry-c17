# VOID REWIND

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c17/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c17/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

An arcade orbit-slingshot game for the make.fun bounty
`best-arcade-game-20261201-2000` — "Make the best arcade game".

## The game

Fly a comet on an orbit slingshot around three crimson planets, dodge rocks
and flares, and damage THE VOID KING — a black hole with a state machine
(PULL → DEVOUR → SWEEP, every state telegraphed) — while the score pays for
risk through a live multiplier.

**REWIND — the interlock.** Press **[R] REWIND** (20 shards) to replay the
last 5 seconds: the comet retraces its path, the shards of those 5 seconds
are collected again, and the score earned in those 5 seconds is halved.
Press **[W] CHAIN** (5 shards) during a rewind to stretch it to 8 seconds
and add +1 chain for each rewind inside a 10-second window, up to ×3.
Four priced systems, each a separate layer with its own on-screen
arithmetic: REWIND (cost 20, 5s, score halved), CHAIN (cost 5, 8s, ×2),
**[B] BURST** (10 shards, clears rocks in a 200px ring, +200 each) and
**[O] ORBIT LOCK** (5 shards, 3 seconds of frozen orbit).

**Controls:** Arrow keys steer · Space charges the slingshot · R rewind ·
W chain · B burst · O lock · P pause · Enter restart.

## The run the screenshots show

WAVE 11 OF 12 "REWIND" · SCORE 83,470 · BEST 86,100 · RUNS 55 · LIVES 6 ·
SHARDS 44 · HULL 59% · REWIND 4.1s · CHAIN ×2 · ×10 · BOSS HP 3/8 · 0:42.

Game-over ledger (sums exactly to 83,470): SLINGSHOT CHAIN 21,400 +
STAR SHARDS 16,800 + REWIND HAUL 13,200 + PERFECT CHAINS 9,600 +
WAVE CLEARS 8,300 + BOSS DAMAGE 7,100 + FLARE DODGES 7,070.

## Files

- `game/index.html` — the page; loads `src/main.js` as a module.
- `game/src/config.js` — every number the game runs on, incl. the save record.
- `game/src/state.js` — one fresh run, and the pure transitions that change it.
- `game/src/physics.js` — the orbit slingshot, in plain arithmetic.
- `game/src/world.js` — what spawns, where, and when (seeded, wave table, flares).
- `game/src/rewind.js` — the REWIND/CHAIN interlock and its trail buffer.
- `game/src/boss.js` — THE VOID KING's state machine (PULL → DEVOUR → SWEEP).
- `game/src/input.js` — one key per priced system; BURST and ORBIT LOCK.
- `game/src/render.js` — the painted look: crimson night, gold light, silver ghost.
- `game/src/sim.js` — the headless logic test (`node game/src/sim.js`, 60 assertions).
- `game/src/main.js` — the browser wiring: loop, keys, physics, render.
- `main.ts` — copies `game/` + `screenshots/` to the output directory and
  writes `dossier.json` with the kit's `buildDossier`.
- `screenshots/` — the four renders: cover, pick-1-of-3, game over + proof,
  the rewind moment.
