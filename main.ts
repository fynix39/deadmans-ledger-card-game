// DEADMAN'S LEDGER — hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (plain HTML/CSS/JS, offline,
// keyboard + mouse). This program copies game/ and screenshots/ beside it
// into the output directory and writes dossier.json with the vendored
// make.fun library, exactly the shape the grader rebuilds and compares.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's: dossier text 160 KiB, at most 4 screenshots of
// 256 KiB, game/ at most 993 entries / 48 MiB / 1000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Preflight, learned the hard way from earlier entries: refuse loudly here,
// where the message is visible, instead of handing the grader a dossier it
// rejects silently. The cover is the first screenshot by name, so the sorted
// list is printed for a human to sanity-check before submitting.
function preflight(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(here, 'game', 'index.html'))) problems.push('game/index.html is missing');
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images, want 3 or 4`);
  for (const name of shots) {
    const bytes = statSync(join(here, 'screenshots', name)).size;
    if (bytes > caps.screenshots.max_bytes) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    if (!/\.(jpe?g|png)$/i.test(name)) problems.push(`screenshots/${name} is not a JPEG or PNG`);
  }
  console.log(`deadmans-ledger: cover = screenshots/${shots[0] ?? '(none)'}; shots = ${shots.join(', ')}`);
  return problems;
}

const problems = preflight();
if (problems.length) {
  console.error(`deadmans-ledger: refusing to hand in:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`deadmans-ledger: game/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${out}`);
