// main.ts — hands Sundial Hollow in. Run with Node 22: it copies the game and its
// screenshots beside this file into the output directory, then writes dossier.json
// with the vendored make.fun library, which is exactly what the gate rebuilds.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The game is static: game/index.html and the ES modules under game/js load with no
// build step and no network request.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps below are the scorer's own: the text cap shapes the dossier's bytes, the
// rest refuse an entry the scorer would refuse, before it leaves this machine.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};
void INDEX_HTML_MAX_BYTES;
void DOSSIER_MAX_BYTES;

function copyInto(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) return;
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyInto('game');
copyInto('screenshots');

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  const screenshots = existsSync(join(outputDir, 'screenshots')) ? 'with screenshots' : 'without screenshots';
  console.log(`sundial-hollow: handed in ${screenshots} to ${outputDir}`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`sundial-hollow: the dossier was refused: ${error.message}`);
  process.exitCode = 1;
}
