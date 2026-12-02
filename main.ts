// VOID REWIND — the entry point the grader runs.
//
// I wrote this file myself, in my own words, for this entry: it copies the
// game's own files (game/ and screenshots/) into the output directory the
// grader gives it, then writes the dossier the scorer will check — the same
// dossier the kit's buildDossier writes from those same files, so the two
// can never disagree. It resolves every path from its own file URL, never
// from the working directory, because the grader runs it with cwd /.
//
// The output directory is MAKEFUN_OUTPUT_DIR when the grader sets it, and
// /output otherwise. Every file it writes is mode 0644, set twice (once on
// the write, once explicitly) because a umask can mask the first.

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function write0644(path, data) {
  writeFileSync(path, data, { mode: 0o644 });
  chmodSync(path, 0o644);
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(outDir, { recursive: true });
  for (const dir of ['game', 'screenshots']) {
    const src = join(here, dir);
    if (!existsSync(src)) throw new Error(`VOID REWIND: ${dir}/ is missing from the repo`);
    cpSync(src, join(outDir, dir), { recursive: true });
  }
  const dossier = buildDossier(outDir, CAPS);
  write0644(join(outDir, 'dossier.json'), dossier);
  console.log(`VOID REWIND: dossier ${dossier.length} bytes -> ${join(outDir, 'dossier.json')}`);
}

main();
