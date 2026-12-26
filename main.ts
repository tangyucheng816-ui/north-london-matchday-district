// North London: Matchday District — entry point (Node 22, standard library only).
//
// The game itself is the single self-contained index.html beside this file:
// a 2600x2000 open-world district with a stadium, canal bridges, market row,
// park and tube station, 16 wandering locals, 8 traffic cars, a four-stage
// quest chain, 12 golden cannons, a x1-x5 combo system, district banners,
// floodlit finale and an S/A/B/C rating. Keyboard and touch both work, and
// the page makes no network requests, so it plays offline in any browser.
//
// This program hands the entry in. It copies index.html into out/game/,
// copies the screenshots beside it, and writes out/dossier.json — the
// summary the grader reads — using the vendored make.fun library.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader container MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier layout wants the playable page under game/, screenshots under
// screenshots/, and dossier.json at the root of the output directory.
mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });

const pageSource = join(here, 'index.html');
if (!existsSync(pageSource)) {
  console.error(`main.ts: missing game page at ${pageSource}`);
  process.exit(1);
}
cpSync(pageSource, join(out, 'game', 'index.html'));

const shotsSource = join(here, 'screenshots');
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(out, 'screenshots'), { recursive: true });
}

// Caps mirror what the scorer accepts: bounded dossier text, at most four
// screenshots of 256 KiB each, and a generous ceiling on the game tree so a
// runaway asset folder is refused here rather than at grading time.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
