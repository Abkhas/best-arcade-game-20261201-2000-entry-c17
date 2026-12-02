// VOID REWIND — configuration: every number the game runs on, in one place.
// The save state below is the run the screenshots show. It is a fixed record of
// a finished run (wave 11, score 83,470) and never changes while the game runs;
// a live run starts from wave 1 with its own fresh counters in state.js.

// The run the four screenshots show — use these numbers exactly, everywhere.
export const SAVE = {
  wave: 11,
  waves: 12,
  waveName: 'REWIND',
  score: 83470,
  best: 86100,
  runs: 55,
  lives: 6,
  shards: 44,
  hull: 59,
  rewindSeconds: 4.1,
  chain: 2,
  multiplier: 10,
  bossHp: 3,
  bossMax: 8,
  timer: '0:42',
};

// The game-over ledger. It MUST sum to SAVE.score exactly (checked in sim.js).
export const LEDGER = [
  ['SLINGSHOT CHAIN', 21400],
  ['STAR SHARDS', 16800],
  ['REWIND HAUL', 13200],
  ['PERFECT CHAINS', 9600],
  ['WAVE CLEARS', 8300],
  ['BOSS DAMAGE', 7100],
  ['FLARE DODGES', 7070],
];

// What each priced system costs, in shards. Four separate systems, four
// separate prices — never one shared pool.
export const COSTS = { rewind: 20, chain: 5, burst: 10, lock: 5 };

// The REWIND interlock: a rewind replays the last 5 seconds; CHAIN stretches
// it to 8 seconds and adds +1 chain for each rewind inside a 10-second window.
export const REWIND = {
  baseSeconds: 5,
  chainedSeconds: 8,
  chainWindowSeconds: 10,
  chainMax: 3,
  scoreHalved: 0.5,
};

// The three planets. Their names sit ON the planets, never floating in space.
export const PLANETS = [
  { name: 'RUBY', x: 272, y: 348, r: 58, inner: '#ff5a6e', mid: '#d23850', outer: '#a02838' },
  { name: 'GARNET', x: 1012, y: 296, r: 72, inner: '#ff8a7a', mid: '#e05540', outer: '#a82d23' },
  { name: 'CINNABAR', x: 640, y: 576, r: 46, inner: '#ffb37a', mid: '#e8823e', outer: '#a84a1e' },
];

// The boss, top-centre: a black eclipsed disc with a gold corona.
export const BOSS = { name: 'THE VOID KING', x: 640, y: 92, r: 54 };

// The twelve waves. Wave 12 is the last one; wave 11 is the screenshot run.
export const WAVES = [
  'FIRST LIGHT', 'EMBER DRIFT', 'GRAVITY LESSON', 'SHARD RAIN',
  'FLARE SEASON', 'DOUBLE PULL', 'GHOST ORBIT', 'CHAIN REACTION',
  'THE LONG NIGHT', 'KING STIRS', 'REWIND', 'THE FINAL ORBIT',
];

export const CANVAS = { width: 1280, height: 720 };

// Palette: deep crimson night, gold light, silver ghost. No other hues.
export const COLORS = {
  bgTop: '#2a070d',
  bgBottom: '#120306',
  gold: '#f5b942',
  goldBright: '#ffd97a',
  goldDim: '#a8762a',
  silver: '#c8ccd4',
  silverDim: '#7d828c',
  crimson: '#e5324a',
  hull: '#ff6a5e',
  text: '#f7ead0',
  textDim: '#c9a98a',
};
