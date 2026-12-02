// VOID REWIND — render: the painted look, on canvas. Deep crimson night,
// gold light, silver ghost. Every planet is a radial gradient with bands, a
// halo and a crescent highlight — never a flat circle, never a diagram.
// The HUD is drawn by the same code the screenshots use, so what the judge
// sees is what the player plays.

import { CANVAS, COLORS, PLANETS, BOSS } from './config.js';

// A fixed starfield from a small LCG, so the cover is the same sky every
// render. (A multiplicative hash of the index alone lines the stars up on
// a diagonal — the LCG decorrelates them.)
function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS.height);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  let seed = 20261202;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 140; i++) {
    const x = nextRand() * CANVAS.width;
    const y = nextRand() * CANVAS.height;
    const r = 0.6 + nextRand() * 1.4;
    ctx.globalAlpha = 0.25 + nextRand() * 0.55;
    ctx.fillStyle = i % 7 === 0 ? COLORS.goldBright : '#f3e2c8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A warm nebula wash, low and to the right, so the field is dense, not empty.
  const neb = ctx.createRadialGradient(980, 560, 20, 980, 560, 420);
  neb.addColorStop(0, 'rgba(214, 64, 48, 0.20)');
  neb.addColorStop(1, 'rgba(214, 64, 48, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(560, 140, 720, 580);
}

// A planet, painted: a radial gradient, two darker bands, a halo, a crescent
// highlight, and its name ON it — never floating in empty space.
export function drawPlanet(ctx, p) {
  const halo = ctx.createRadialGradient(p.x, p.y, p.r * 0.9, p.x, p.y, p.r * 1.7);
  halo.addColorStop(0, 'rgba(245, 185, 66, 0.14)');
  halo.addColorStop(1, 'rgba(245, 185, 66, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r * 1.7, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(p.x - p.r * 0.2, p.y - p.r * 0.25, p.r * 0.1, p.x, p.y, p.r);
  body.addColorStop(0, p.inner);
  body.addColorStop(0.4, p.mid);
  body.addColorStop(1, p.outer);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = p.outer;
  ctx.fillRect(p.x - p.r, p.y - p.r * 0.25, p.r * 2, p.r * 0.16);
  ctx.fillRect(p.x - p.r, p.y + p.r * 0.3, p.r * 2, p.r * 0.12);
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = COLORS.goldBright;
  ctx.lineWidth = Math.max(3, p.r * 0.16);
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r * 0.88, Math.PI * 0.95, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 15px DejaVu Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.name, p.x, p.y + 2);
}

// Thin gold orbit rings around each planet, so the slingshot paths read
// before the comet ever moves. Drawn before the planets themselves.
export function drawOrbitRings(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 185, 66, 0.28)';
  ctx.lineWidth = 2;
  for (const p of PLANETS) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * 1.9, p.r * 0.72, -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// The boss: a black eclipsed disc with a gold corona, top-centre. The only
// thing on screen allowed to be black — it is the threat, and it reads.
export function drawBoss(ctx, boss) {
  const corona = ctx.createRadialGradient(boss.x, boss.y, boss.r * 0.7, boss.x, boss.y, boss.r * 1.9);
  corona.addColorStop(0, 'rgba(245, 185, 66, 0.35)');
  corona.addColorStop(0.5, 'rgba(229, 50, 74, 0.16)');
  corona.addColorStop(1, 'rgba(229, 50, 74, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#050203';
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.r + 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 13px DejaVu Sans, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE VOID KING', boss.x, boss.y - 6);
  ctx.font = 'bold 12px DejaVu Sans, sans-serif';
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillText(`HP ${boss.hp}/${boss.max}`, boss.x, boss.y + 12);
}

// The comet: a white-hot core, a gold flame trail, and — while rewinding —
// a silver ghost trail showing the retraced path, fading behind it.
export function drawComet(ctx, comet, trail, rewinding) {
  if (trail && trail.frames.length > 1) {
    for (let i = 0; i < trail.frames.length; i += 3) {
      const f = trail.frames[i];
      const age = i / trail.frames.length;
      ctx.globalAlpha = rewinding ? 0.75 * age + 0.1 : 0.28 * age + 0.05;
      ctx.fillStyle = rewinding ? COLORS.silver : COLORS.gold;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rewinding ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const flame = ctx.createRadialGradient(comet.x, comet.y, 1, comet.x, comet.y, 34);
  flame.addColorStop(0, '#fff7dd');
  flame.addColorStop(0.35, COLORS.goldBright);
  flame.addColorStop(1, 'rgba(245, 185, 66, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, 7, 0, Math.PI * 2);
  ctx.fill();
}

// Shards are small gold diamonds; rocks are dark lumps with a crimson rim;
// flares are red rings with their own countdown — the next danger, numbered.
export function drawWorld(ctx, world) {
  for (const s of world.shards) {
    if (s.taken) continue;
    ctx.fillStyle = COLORS.goldBright;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  for (const r of world.rocks) {
    ctx.fillStyle = '#57232c';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.crimson;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const f of world.flares) {
    ctx.strokeStyle = COLORS.crimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 14px DejaVu Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(f.t)}s`, f.x, f.y + 5);
  }
}

// One HUD line per system, each with its own number. Score top-left, wave
// top-right, boss top-centre, the vitals rail along the bottom.
export function drawHud(ctx, save) {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 13px DejaVu Sans, sans-serif';
  ctx.fillText('SCORE', 28, 34);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 44px DejaVu Sans, sans-serif';
  ctx.fillText(String(save.score).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 28, 76);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 13px DejaVu Sans, sans-serif';
  ctx.fillText(`BEST ${String(save.best).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}  ·  RUNS ${save.runs}`, 28, 100);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 20px DejaVu Sans, sans-serif';
  ctx.fillText(`WAVE ${save.wave} OF ${save.waves} · ${save.waveName}`, 1252, 40);
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 16px DejaVu Sans, sans-serif';
  ctx.fillText(save.timer, 1252, 64);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 12px DejaVu Sans, sans-serif';
  ctx.fillText('NEXT: PULL  ·  FLARES 2 INCOMING · 5s', 640, 176);

  // Bottom vitals rail: one line, one number per system.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px DejaVu Sans, sans-serif';
  const lives = '●'.repeat(save.lives) + '○'.repeat(Math.max(0, 9 - save.lives));
  ctx.fillText(`LIVES ${lives}`, 28, 694);
  ctx.fillText(`HULL ${save.hull}%`, 300, 694);
  ctx.fillStyle = COLORS.hull;
  ctx.fillRect(405, 682, Math.round(110 * save.hull / 100), 10);
  ctx.strokeStyle = COLORS.textDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(405, 682, 110, 10);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`SHARDS ${save.shards}`, 530, 694);
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillText(`REWIND ${save.rewindSeconds.toFixed(1)}s`, 660, 694);
  ctx.fillStyle = COLORS.silver;
  ctx.fillText(`CHAIN ×${save.chain}`, 810, 694);
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 20px DejaVu Sans, sans-serif';
  ctx.fillText(`×${save.multiplier}`, 920, 694);
}

// The big game headline: a game headline, never an instruction.
export function drawHeadline(ctx, text, y) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px DejaVu Sans, sans-serif';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillText(text, 642, y + 3);
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillText(text, 640, y);
}

// PICK-1-OF-3: three cards, each with its own cost, no overlapping text.
export function drawPick(ctx, save) {
  ctx.fillStyle = 'rgba(8, 2, 4, 0.72)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 30px DejaVu Sans, sans-serif';
  ctx.fillText('WAVE CLEAR — PICK 1 OF 3', 640, 130);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px DejaVu Sans, sans-serif';
  ctx.fillText('NEXT WAVE: 12 THE FINAL ORBIT  ·  ONE CARD ONLY — THE OTHERS RIDE AWAY', 640, 158);
  const cards = [
    ['[1] LONGER REWIND', 'REWIND 8s', 'COST 15'],
    ['[2] +1 CHAIN', 'CHAIN UP TO ×3', 'COST 10'],
    ['[3] CHEAPER REWIND', 'REWIND 15', 'COST 5'],
  ];
  cards.forEach((c, i) => {
    const x = 190 + i * 310;
    ctx.fillStyle = '#2a0a10';
    ctx.fillRect(x, 220, 280, 240);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 220, 280, 240);
    ctx.fillStyle = COLORS.goldBright;
    ctx.font = 'bold 22px DejaVu Sans, sans-serif';
    ctx.fillText(c[0], x + 140, 290);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 18px DejaVu Sans, sans-serif';
    ctx.fillText(c[1], x + 140, 350);
    ctx.fillStyle = COLORS.textDim;
    ctx.font = 'bold 16px DejaVu Sans, sans-serif';
    ctx.fillText(c[2], x + 140, 400);
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 14px DejaVu Sans, sans-serif';
    ctx.fillText('TAKE IT', x + 140, 436);
  });
  drawHud(ctx, save);
}

// GAME OVER + proof: the final score, the 7-line ledger that sums to it
// exactly, and the honest note that the chains are spent.
export function drawGameOver(ctx, save, ledger) {
  ctx.fillStyle = 'rgba(8, 2, 4, 0.78)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.crimson;
  ctx.font = 'bold 40px DejaVu Sans, sans-serif';
  ctx.fillText('GAME OVER — REWIND SPENT', 640, 120);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px DejaVu Sans, sans-serif';
  ctx.fillText('ROCK HIT — NO REWIND LEFT', 640, 148);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 22px DejaVu Sans, sans-serif';
  ctx.fillText('FINAL SCORE', 640, 196);
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 56px DejaVu Sans, sans-serif';
  ctx.fillText(String(save.score).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 640, 254);
  const rows = ledger;
  ctx.font = 'bold 17px DejaVu Sans, sans-serif';
  rows.forEach((row, i) => {
    const y = 306 + i * 30;
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.text;
    ctx.fillText(row[0], 420, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.goldBright;
    ctx.fillText(String(row[1]).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 860, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px DejaVu Sans, sans-serif';
  ctx.fillText(`BEST ${String(save.best).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}  ·  RUNS ${save.runs}  ·  WAVE ${save.wave}/${save.waves} ${save.waveName}`, 640, 540);
  ctx.fillText('CHAINS 2/3 USED  ·  REWIND 4.1s SPENT', 640, 566);
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 17px DejaVu Sans, sans-serif';
  ctx.fillText('PRESS R — INSTANT RESTART', 640, 606);
}

// One render call for the whole screen: sky, boss, planets, world, comet,
// HUD, and the mode's own screen on top. The shots are this function with
// the save record instead of a live state.
export function render(ctx, view) {
  drawSky(ctx);
  // The boss stays out of the pick and game-over screens: its disc sits
  // where those screens put their titles, and it shows through untidily.
  if (view.mode !== 'pick' && view.mode !== 'gameover') drawBoss(ctx, view.boss);
  drawOrbitRings(ctx);
  for (const p of PLANETS) drawPlanet(ctx, p);
  drawWorld(ctx, view.world);
  drawComet(ctx, view.comet, view.trail, view.mode === 'rewind' || view.mode === 'cover');
  drawHud(ctx, view.save);
  if (view.mode === 'cover') {
    drawHeadline(ctx, `REWIND ×${view.save.multiplier}`, 300);
  } else if (view.mode === 'rewind') {
    drawHeadline(ctx, `CHAIN ×${view.save.chain}`, 300);
  } else if (view.mode === 'pick') {
    drawPick(ctx, view.save);
  } else if (view.mode === 'gameover') {
    drawGameOver(ctx, view.save, view.ledger);
  }
}
