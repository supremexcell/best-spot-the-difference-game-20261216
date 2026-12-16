// Kartu Pos Kembar hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ folders to the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR
// elsewhere) and writes dossier.json with the vendored make.fun
// library. Paths resolve from this file's URL, never the cwd, and
// two runs over the same repository write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one hand-in tree (game/ or screenshots/) into the output
// directory; a missing tree still leaves an empty folder behind so
// buildDossier reports the real problem instead of a copy error.
function copyHandInTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  } else {
    mkdirSync(to, { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });
copyHandInTree('game');
copyHandInTree('screenshots');

// The scorer's caps: text_max_bytes shapes the dossier text; the rest
// refuse an entry the scorer would refuse (over 4 screenshots, one
// over 256 KiB, game/ over 993 entries or 48 MiB, a path over 1000
// bytes), so a local run fails exactly where the scorer would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
