// main.ts — the entry point the judge runs. It copies the game and the screenshots to
// the output directory and writes dossier.json with the vendored make.fun library, so
// the dossier describes exactly the files that are handed in.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DossierError, buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's own caps: only text_max_bytes shapes the bytes, the rest refuse. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Sundial Hollow handed in: ${dossier.length} bytes of dossier in ${out}`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  const limit = error.limit ? ` (over ${error.limit})` : '';
  console.error(`dossier refused${limit}: ${error.message}`);
  process.exitCode = 1;
}
