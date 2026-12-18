// DEADMAN'S LEDGER — entry point: canvas, input (mouse + keys 1-5), the
// animation loop, and ?shot= states for deterministic screenshots.

import { newRun, startDuel, playCard, pickRelic } from './engine.js';
import { W, H, drawTitle, drawTable, drawDraft, drawEnd } from './render.js';
import { shotState } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = shotState(shot) || newRun(Number(params.get('seed')) || 20261218);
if (shot === 'title') run.screen = 'title';

let hits = [], hover = null, showLastUntil = 0, lastScreen = run.screen;

function fitCanvas() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * s)}px`;
  canvas.style.height = `${Math.floor(H * s)}px`;
}
addEventListener('resize', fitCanvas); fitCanvas();

function act(hit) {
  if (!hit) return;
  if (hit.kind === 'start') { startDuel(run); sfx.chips(); }
  else if (hit.kind === 'restart') { run = newRun((Math.random() * 1e9) | 0); startDuel(run); sfx.chips(); }
  else if (hit.kind === 'relic') { pickRelic(run, hit.id); sfx.relic(); }
  else if (hit.kind === 'card') {
    const before = { tricks: run.tricksYou, life: run.life, screen: run.screen };
    if (playCard(run, hit.id)) {
      sfx.card();
      showLastUntil = performance.now() + 1100;
      if (run.life < before.life) sfx.houseCut();
      else if (run.tricksYou > before.tricks) sfx.trickWin();
      if (run.screen === 'draft') sfx.chips();
      if (run.screen === 'loss') sfx.death();
      if (run.screen === 'win') sfx.relic();
    } else sfx.trickLose();
  }
}

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', (e) => {
  const p = toGame(e);
  const hit = hits.find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  hover = hit && hit.kind === 'card' ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
});
canvas.addEventListener('click', (e) => {
  const p = toGame(e);
  act(hits.find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h));
});
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (k === 'r' && run.screen !== 'title') { act({ kind: 'restart' }); return; }
  if (k === 'enter' || k === ' ') {
    if (run.screen === 'title') act({ kind: 'start' });
    else if (run.screen === 'win' || run.screen === 'loss') act({ kind: 'restart' });
    return;
  }
  const n = Number(k);
  if (n >= 1 && n <= 5) {
    if (run.screen === 'play' && run.hand[n - 1]) act({ kind: 'card', id: run.hand[n - 1].id });
    else if (run.screen === 'draft' && run.draft[n - 1] != null) act({ kind: 'relic', id: run.draft[n - 1] });
  }
});

function frame(t) {
  const ui = { t, hover, showLast: performance.now() < showLastUntil };
  if (run.screen === 'title') hits = drawTitle(ctx, t);
  else if (run.screen === 'draft') hits = drawDraft(ctx, run, t);
  else if (run.screen === 'win') hits = drawEnd(ctx, run, true, t);
  else if (run.screen === 'loss') hits = drawEnd(ctx, run, false, t);
  else hits = drawTable(ctx, run, ui);
  if (run.screen !== lastScreen) lastScreen = run.screen;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__ledger = { get run() { return run; }, act };
