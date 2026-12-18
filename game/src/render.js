// DEADMAN'S LEDGER — canvas renderer. One haunted table, drawn procedurally:
// green felt, brass rail, candle glow, ornate cards, a veiled dealer portrait,
// the house-charge meter that is the whole threat, relics, log and ledger.

import { SUITS, RANKS, DEALERS, RELICS } from './data.js';
import { legalCards } from './engine.js';

export const W = 1280, H = 720;
const GOLD = '#d9a441', CREAM = '#f3e5c3', INK = '#17131f', BLOOD = '#c1272d';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color = CREAM, align = 'left', weight = 700, font = 'Georgia,serif') {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillText(s, x, y);
}

export function drawBackdrop(ctx, t = 0) {
  const g = ctx.createRadialGradient(640, 340, 80, 640, 360, 820);
  g.addColorStop(0, '#1d5c3a'); g.addColorStop(0.55, '#123d27'); g.addColorStop(1, '#071a10');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // damask diamonds on the felt
  ctx.strokeStyle = 'rgba(217,164,65,0.07)'; ctx.lineWidth = 1;
  for (let x = -H; x < W; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + H, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  // brass-railed oval table
  ctx.beginPath(); ctx.ellipse(640, 372, 470, 272, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#5a3a16'; ctx.lineWidth = 26; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 372, 470, 272, 0, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 372, 438, 244, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243,229,195,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  // candle glows in the corners
  for (const [cx, cy] of [[70, 60], [1210, 60], [70, 668], [1210, 668]]) {
    const flick = 0.85 + 0.15 * Math.sin(t / 90 + cx);
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 120 * flick);
    cg.addColorStop(0, 'rgba(255,190,90,0.5)'); cg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, 120 * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffdf9e'; ctx.beginPath(); ctx.ellipse(cx, cy, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(cx - 6, cy + 10, 12, 30);
  }
  // chip stacks
  drawChips(ctx, 312, 462, BLOOD, 6); drawChips(ctx, 968, 462, GOLD, 5);
}
function drawChips(ctx, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y - i * 7, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
    ctx.beginPath(); ctx.ellipse(x, y - i * 7, 20, 7, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
}

// Procedural dealer portrait: veiled/hatted silhouette in an oval gilt frame.
export function drawDealer(ctx, dealer, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 14); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, `hsl(${dealer.hue} 45% 26%)`); g.addColorStop(1, `hsl(${dealer.hue} 60% 10%)`);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, cy = y + h * 0.46, r = w * 0.27;
  // shoulders / dress
  ctx.fillStyle = `hsl(${dealer.hue} 55% 16%)`;
  ctx.beginPath(); ctx.ellipse(cx, y + h * 1.02, w * 0.52, h * 0.5, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, y + h * 1.02, w * 0.52, h * 0.5, 0, Math.PI, 0); ctx.stroke();
  // pale face
  ctx.fillStyle = '#e9d8c8'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  // hair / veil
  ctx.fillStyle = `hsl(${dealer.hue} 40% 12%)`;
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.34, r * 0.95, r * 0.78, 0, Math.PI, 0); ctx.fill();
  if (dealer.veil) {
    ctx.fillStyle = 'rgba(20,14,30,0.42)';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, r * 0.92, r * 1.05, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(243,229,195,0.5)';
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx + i * r * 0.26, cy - r * 0.72, 2.2, 0, Math.PI * 2); ctx.fill(); }
  }
  if (dealer.hat === 'top') {
    ctx.fillStyle = '#14101c'; ctx.fillRect(cx - r * 0.62, cy - r * 1.85, r * 1.24, r * 1.15);
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.72, r * 1.25, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BLOOD; ctx.fillRect(cx - r * 0.62, cy - r * 0.95, r * 1.24, r * 0.22);
  }
  if (dealer.hat === 'bonnet' || dealer.hat === 'cap') {
    ctx.fillStyle = `hsl(${dealer.hue} 50% 20%)`;
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.62, r * 1.3, r * 0.5, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  }
  // glowing eyes + lips
  ctx.fillStyle = '#ffd76a';
  ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.ellipse(cx - r * 0.34, cy - r * 0.05, r * 0.11, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.34, cy - r * 0.05, r * 0.11, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = BLOOD;
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.52, r * 0.26, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  // hair falling past the shoulders, pearl necklace, earrings
  ctx.fillStyle = `hsl(${dealer.hue} 42% 13%)`;
  ctx.beginPath(); ctx.ellipse(cx - r * 0.92, cy + r * 0.55, r * 0.3, r * 1.05, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.92, cy + r * 0.55, r * 0.3, r * 1.05, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(cx + i * r * 0.17, cy + r * (1.28 - Math.abs(i) * 0.045), 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(cx - r * 0.86, cy + r * 0.42, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.86, cy + r * 0.42, 4, 0, Math.PI * 2); ctx.fill();
  // cameo brooch
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.86, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a3a'; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.86, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.faceDown) { g.addColorStop(0, '#3b1454'); g.addColorStop(1, '#1c0a2e'); }
  else { g.addColorStop(0, '#fdf6e0'); g.addColorStop(1, '#e8d9b0'); }
  ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.trump ? GOLD : '#8a6d2f'; ctx.lineWidth = opts.trump ? 5 : 2; ctx.stroke();
  if (opts.faceDown) {
    rr(ctx, x + 7, y + 7, w - 14, h - 14, 7); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '☠', x + w / 2, y + h / 2 - 8, w * 0.42, GOLD, 'center');
    text(ctx, 'LEDGER', x + w / 2, y + h - 18, 11, CREAM, 'center', 700, 'Georgia,serif');
    ctx.restore(); return;
  }
  const suit = SUITS[card.suit], col = suit.color;
  text(ctx, RANKS[card.rank], x + 8, y + 17, Math.max(17, w * 0.24), col, 'left', 900);
  text(ctx, suit.glyph, x + 9, y + 40, Math.max(15, w * 0.2), col, 'left', 900);
  text(ctx, RANKS[card.rank], x + w - 8, y + h - 34, Math.max(17, w * 0.24), col, 'right', 900);
  // big centre pip / court figure
  if (card.rank >= 4) {
    const court = ['J', 'Q', 'K', 'A'][card.rank - 4];
    ctx.fillStyle = col; ctx.globalAlpha = 0.14;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 0.44, w * 0.3, h * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    text(ctx, court === 'A' ? suit.glyph : '♛', x + w / 2, y + h * 0.4, w * 0.52, col, 'center', 900);
    text(ctx, court === 'A' ? 'ACE' : { J: 'JACK', Q: 'QUEEN', K: 'KING' }[court], x + w / 2, y + h * 0.63, 12, col, 'center', 900);
  } else {
    text(ctx, suit.glyph, x + w / 2, y + h * 0.44, w * 0.58, col, 'center', 900);
  }
  // charge cost: the price of playing it
  const costCol = card.cost >= 3 ? BLOOD : card.cost === 2 ? '#b3540e' : '#14532d';
  rr(ctx, x + 6, y + h - 26, w - 12, 20, 6); ctx.fillStyle = costCol; ctx.fill();
  text(ctx, `CHARGE +${card.cost}`, x + w / 2, y + h - 15, Math.max(11, w * 0.13), '#fff', 'center', 900, 'Arial,sans-serif');
  if (opts.trump) {
    rr(ctx, x + w / 2 - 32, y - 11, 64, 20, 9); ctx.fillStyle = GOLD; ctx.fill();
    text(ctx, '★ TRUMP', x + w / 2, y - 1, 12, INK, 'center', 900, 'Arial,sans-serif');
  }
  if (opts.dim) { rr(ctx, x, y, w, h, 10); ctx.fillStyle = 'rgba(10,8,18,0.55)'; ctx.fill(); }
  if (opts.selected) { rr(ctx, x - 4, y - 4, w + 8, h + 8, 13); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
}

function panel(ctx, x, y, w, h, title) {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(10,14,22,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  if (title) text(ctx, title, x + w / 2, y + 20, 15, GOLD, 'center', 900, 'Arial,sans-serif');
}

export function drawChargeMeter(ctx, run, x, y, w) {
  const frac = Math.min(1, run.charge / run.chargeCap);
  text(ctx, 'HOUSE CHARGE', x, y - 14, 15, '#ffb3ab', 'left', 900, 'Arial,sans-serif');
  text(ctx, `${run.charge}/${run.chargeCap}`, x + w, y - 14, 17, '#fff', 'right', 900, 'Arial,sans-serif');
  rr(ctx, x, y, w, 26, 13); ctx.fillStyle = '#241016'; ctx.fill();
  ctx.strokeStyle = BLOOD; ctx.lineWidth = 2; ctx.stroke();
  if (frac > 0) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#e08a00'); g.addColorStop(1, BLOOD);
    rr(ctx, x + 3, y + 3, (w - 6) * frac, 20, 10); ctx.fillStyle = g; ctx.fill();
  }
  for (let i = 1; i < run.chargeCap; i++) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + (w * i) / run.chargeCap - 1, y + 3, 2, 20);
  }
  if (frac >= 0.7) text(ctx, `⚠ HOUSE CUT IMMINENT — ${run.dealer.name.split(' ')[0]} collects ${run.duel.cut} life!`,
    x + w / 2, y + 42, 15, '#ff8a80', 'center', 900, 'Arial,sans-serif');
  else text(ctx, 'every card YOU play feeds this meter', x + w / 2, y + 42, 13, '#d8c9a3', 'center', 400, 'Georgia,serif');
}

// The full table. Returns click hitboxes for the player's hand / buttons.
export function drawTable(ctx, run, ui = {}) {
  drawBackdrop(ctx, ui.t || 0);
  const hits = [];
  const dealer = run.dealer, duel = run.duel;

  // top ledger bar
  panel(ctx, 268, 10, 744, 52);
  text(ctx, `DUEL ${duel.n}/240`, 292, 36, 24, '#fff', 'left', 900, 'Arial,sans-serif');
  text(ctx, `${duel.table} · pot ${duel.pot} chips`, 470, 28, 16, CREAM, 'left');
  text(ctx, `trump ${SUITS[run.trump].glyph} ${SUITS[run.trump].name}`, 470, 50, 14, GOLD, 'left', 700, 'Arial,sans-serif');
  text(ctx, `🪙 ${run.chips.toLocaleString()}`, 986, 28, 19, '#ffe27a', 'right', 900, 'Arial,sans-serif');
  text(ctx, `♥ LIFE ${run.life}/${run.maxLife}`, 986, 50, 16, '#ff9d97', 'right', 900, 'Arial,sans-serif');

  // left: dealer portrait + identity + tell
  panel(ctx, 14, 10, 240, 470);
  drawDealer(ctx, dealer, 34, 24, 200, 238);
  text(ctx, dealer.name.toUpperCase(), 134, 284, dealer.name.length > 14 ? 19 : 23, '#fff', 'center', 900);
  text(ctx, dealer.title, 134, 308, 15, GOLD, 'center', 400);
  text(ctx, 'THE TELL', 134, 340, 12, '#9fb7a8', 'center', 900, 'Arial,sans-serif');
  wrapText(ctx, `“${dealer.tell}”`, 134, 362, 210, 15, CREAM);
  text(ctx, `tricks  ${run.tricksFoe} — ${run.tricksYou}  you`, 134, 428, 17, '#fff', 'center', 900, 'Arial,sans-serif');
  text(ctx, `first to 3 tricks takes duel ${duel.n}`, 134, 452, 13, '#d8c9a3', 'center', 400);

  // charge meter, centre-top of the felt — the threat, unmissable
  drawChargeMeter(ctx, run, 400, 96, 480);

  // opponent hand (backs, or face-up with a peek relic)
  const foeW = 78, foeH = 110;
  run.foeHand.forEach((card, i) => {
    const x = 640 - (run.foeHand.length * (foeW + 10) - 10) / 2 + i * (foeW + 10);
    drawCard(ctx, card, x, 166, foeW, foeH, { faceDown: !run.mods.peek, trump: card.suit === run.trump && run.mods.peek, angle: (i - 2) * 0.03 });
  });
  text(ctx, run.mods.peek ? `${dealer.name}'s hand — revealed by your relic` : `${dealer.name}'s hand`,
    640, 156, 13, '#d8c9a3', 'center', 700, 'Arial,sans-serif');

  // cards on the table, mid-trick
  run.table.forEach((play, i) => {
    const x = play.who === 'you' ? 520 : 668, y = play.who === 'you' ? 330 : 292;
    drawCard(ctx, play.card, x, y, 96, 134, { trump: play.card.suit === run.trump, angle: play.who === 'you' ? -0.05 : 0.06 });
    text(ctx, play.who === 'you' ? 'YOU PLAYED' : dealer.name.toUpperCase().slice(0, 16),
      x + 48, y + 152, 13, play.who === 'you' ? '#ffe27a' : '#ff9d97', 'center', 900, 'Arial,sans-serif');
  });
  if (!run.table.length && ui.showLast && run.lastTrick) {
    // ghost of the trick just settled, so the player sees what beat what
    run.lastTrick.plays.forEach((play) => {
      const x = play.who === 'you' ? 520 : 668, y = play.who === 'you' ? 330 : 292;
      ctx.globalAlpha = 0.75;
      drawCard(ctx, play.card, x, y, 96, 134, { trump: play.card.suit === run.trump });
      ctx.globalAlpha = 1;
      text(ctx, play.who === run.lastTrick.winner ? '★ TAKES THE TRICK' : 'beaten',
        x + 48, y + 152, 13, play.who === run.lastTrick.winner ? '#ffe27a' : '#9fb7a8', 'center', 900, 'Arial,sans-serif');
    });
  } else if (!run.table.length)
    text(ctx, run.leader === 'you' ? '— your lead: choose a card —' : `— ${dealer.name} leads —`,
      640, 392, 20, CREAM, 'center', 700);

  // live event banner
  if (run.lastEvent) {
    rr(ctx, 360, 492, 560, 34, 17); ctx.fillStyle = 'rgba(120,16,22,0.88)'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, run.lastEvent, 640, 510, 16, '#fff', 'center', 900, 'Arial,sans-serif');
  }
  text(ctx, run.message || '', 640, 542, 16, CREAM, 'center', 400);

  // player hand, big and readable; illegal cards dimmed
  const legal = new Set(legalCards(run).map((c) => c.id));
  const cw = 104, ch = 146;
  run.hand.forEach((card, i) => {
    const x = 640 - (run.hand.length * (cw + 12) - 12) / 2 + i * (cw + 12);
    const y = 560 - (ui.hover === card.id ? 16 : 0);
    drawCard(ctx, card, x, y, cw, ch, {
      trump: card.suit === run.trump, dim: !legal.has(card.id), selected: ui.hover === card.id,
    });
    ctx.fillStyle = '#17131f'; ctx.beginPath(); ctx.arc(x + cw - 13, y + 13, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}`, x + cw - 13, y + 14, 13, '#ffe27a', 'center', 900, 'Arial,sans-serif');
    hits.push({ kind: 'card', id: card.id, x, y: 560, w: cw, h: ch });
  });

  // right: relics owned + ledger log
  panel(ctx, 1026, 10, 240, 470, `RELICS ${run.relics.length}/36`);
  if (!run.relics.length) wrapText(ctx, 'No relics yet — win a duel, draft one of three.', 1146, 70, 200, 14, '#d8c9a3');
  run.relics.slice(-8).forEach((idx, i) => {
    const r = RELICS[idx], y = 58 + i * 34;
    rr(ctx, 1042, y, 208, 30, 8); ctx.fillStyle = 'rgba(217,164,65,0.16)'; ctx.fill();
    text(ctx, r.icon, 1062, y + 15, 17, GOLD, 'center');
    text(ctx, r.name, 1082, y + 15, 14, '#fff', 'left', 700, 'Arial,sans-serif');
  });
  text(ctx, 'THE LEDGER SAYS', 1146, 342, 12, '#9fb7a8', 'center', 900, 'Arial,sans-serif');
  run.log.slice(0, 5).forEach((line, i) => wrapText(ctx, line, 1146, 366 + i * 24, 216, 12.5, '#e6d9b8', 1));

  // bottom-left mission strip
  panel(ctx, 14, 492, 240, 218, 'MISSION');
  wrapText(ctx, `Take 3 tricks at ${duel.table} without letting the charge meter fill.`, 134, 548, 210, 15, '#fff');
  text(ctx, `page ${Math.ceil(duel.n / 12)} of 20 · seat ${((duel.n - 1) % 12) + 1} of 12`, 134, 612, 13, GOLD, 'center', 700, 'Arial,sans-serif');
  text(ctx, 'R restart · M mute', 134, 646, 13, '#9fb7a8', 'center', 400, 'Arial,sans-serif');
  text(ctx, "DEADMAN'S LEDGER", 134, 684, 16, GOLD, 'center', 900);
  panel(ctx, 1026, 492, 240, 218, 'HOW IT BITES');
  wrapText(ctx, 'Loud cards win tricks and arm the house. Quiet cards starve it. Order is everything.', 1146, 552, 210, 15, '#fff');
  wrapText(ctx, 'Follow suit if you can. Trump beats the led suit.', 1146, 626, 210, 14, '#d8c9a3');
  return hits;
}

export function wrapText(ctx, s, cx, y, maxW, size, color, maxLines = 3) {
  ctx.font = `400 ${size}px Georgia,serif`;
  const words = String(s).split(' '); const lines = []; let line = '';
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) =>
    text(ctx, l, cx, y + i * (size + 5), size, color, 'center', 400));
  return lines.length;
}

export function drawTitle(ctx, t = 0) {
  drawBackdrop(ctx, t);
  ctx.fillStyle = 'rgba(5,8,14,0.55)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'THE HAUNTED CASINO PRESENTS', 640, 58, 17, GOLD, 'center', 900, 'Arial,sans-serif');
  text(ctx, "DEADMAN'S", 640, 128, 92, '#fff', 'center', 900);
  text(ctx, 'LEDGER', 640, 212, 92, GOLD, 'center', 900);
  text(ctx, 'every card you play arms the house', 640, 272, 30, '#ffb3ab', 'center', 700);
  text(ctx, '240 duels · 36 relics · 12 dead dealers · one rigged deck', 640, 312, 21, CREAM, 'center', 700, 'Arial,sans-serif');
  // dealer portrait row
  DEALERS.slice(0, 6).forEach((d, i) => {
    const x = 640 - 6 * 118 / 2 + i * 118;
    drawDealer(ctx, d, x, 344, 104, 124);
    text(ctx, d.name.replace('The ', ''), x + 52, 486, 12.5, '#fff', 'center', 700, 'Arial,sans-serif');
  });
  // a fan of loud cards
  const fan = [{ suit: 0, rank: 7, cost: 3 }, { suit: 1, rank: 6, cost: 3 }, { suit: 2, rank: 5, cost: 3 }, { suit: 3, rank: 0, cost: 1 }];
  fan.forEach((c, i) => drawCard(ctx, c, 196 + i * 62, 512, 84, 118, { angle: (i - 1.5) * 0.14, trump: i === 0 }));
  panel(ctx, 560, 512, 470, 150, 'HOW TO PLAY');
  wrapText(ctx, 'Trick-taking vs the dead: follow suit, trump wins, first to 3 tricks takes the duel. But every card YOU play feeds the HOUSE CHARGE — fill it and the dealer cuts your life. Play quiet early, loud late, draft a relic every third duel.', 795, 566, 430, 15.5, '#fff', 4);
  rr(ctx, 1062, 540, 196, 64, 16); ctx.fillStyle = BLOOD; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '▶ SIT DOWN', 1160, 564, 24, '#fff', 'center', 900, 'Arial,sans-serif');
  text(ctx, 'click or press Enter', 1160, 590, 13, '#ffd9d4', 'center', 400, 'Arial,sans-serif');
  text(ctx, 'mouse / keys 1–5 play a card · R restart · M mute', 640, 694, 14, '#9fb7a8', 'center', 400, 'Arial,sans-serif');
  return [{ kind: 'start', x: 1062, y: 540, w: 196, h: 64 }];
}

export function drawDraft(ctx, run, t = 0) {
  drawTable(ctx, run, { t });
  ctx.fillStyle = 'rgba(5,8,14,0.72)'; ctx.fillRect(0, 0, W, H);
  text(ctx, run.lastEvent || 'The duel is settled.', 640, 96, 30, '#fff', 'center', 900);
  text(ctx, 'THE HOUSE OFFERS A RELIC — choose one (click or 1–3)', 640, 140, 19, GOLD, 'center', 900, 'Arial,sans-serif');
  const hits = [];
  run.draft.forEach((idx, i) => {
    const r = RELICS[idx], x = 640 - 3 * 300 / 2 + i * 300, y = 196;
    panel(ctx, x, y, 272, 330);
    text(ctx, r.icon, x + 136, y + 84, 72, GOLD, 'center');
    wrapText(ctx, r.name, x + 136, y + 168, 240, 25, '#fff', 2);
    wrapText(ctx, r.text, x + 136, y + 232, 232, 16.5, CREAM, 4);
    text(ctx, `press ${i + 1}`, x + 136, y + 302, 14, '#9fb7a8', 'center', 700, 'Arial,sans-serif');
    hits.push({ kind: 'relic', id: idx, x, y, w: 272, h: 330 });
  });
  text(ctx, `life ♥ ${run.life}/${run.maxLife} · chips 🪙 ${run.chips.toLocaleString()} · relics ${run.relics.length}/36 · next duel ${run.duelIndex + 2}/240`,
    640, 590, 19, CREAM, 'center', 700, 'Arial,sans-serif');
  return hits;
}

export function drawEnd(ctx, run, won, t = 0) {
  drawTable(ctx, run, { t });
  ctx.fillStyle = won ? 'rgba(16,30,6,0.84)' : 'rgba(24,3,7,0.86)'; ctx.fillRect(0, 0, W, H);
  text(ctx, won ? '🏆 THE LEDGER IS CLOSED' : '☠ THE HOUSE COLLECTS', 640, 110, 58, won ? '#ffe27a' : '#ff8a80', 'center', 900);
  text(ctx, won ? 'YOU WIN — every dead dealer paid, your name struck from the book.'
    : `${run.dealer.name} writes your name in ink. The table keeps your chair.`,
    640, 162, 21, '#fff', 'center', 700);
  panel(ctx, 390, 206, 500, 196, 'FINAL ACCOUNTING');
  const rows = [
    ['duels survived', `${run.result ? run.result.duels : run.duelIndex + 1} / 240`],
    ['chips won', `🪙 ${(run.result ? run.result.chips : run.chips).toLocaleString()}`],
    ['tricks taken', `${run.tricksWonTotal}`],
    ['relics claimed', `${run.relics.length} / 36`],
    ['life remaining', `♥ ${Math.max(0, run.life)}/${run.maxLife}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 440, 252 + i * 30, 17, '#d8c9a3', 'left', 400, 'Arial,sans-serif');
    text(ctx, v, 840, 252 + i * 30, 19, '#fff', 'right', 900, 'Arial,sans-serif');
  });
  // relic collection grid — all 36 slots, owned ones lit
  text(ctx, 'RELIC VAULT', 640, 436, 15, GOLD, 'center', 900, 'Arial,sans-serif');
  RELICS.forEach((r, i) => {
    const x = 640 - 18 * 34 / 2 + (i % 18) * 34, y = 462 + Math.floor(i / 18) * 40;
    const owned = run.relics.includes(i);
    rr(ctx, x, y, 30, 34, 6);
    ctx.fillStyle = owned ? 'rgba(217,164,65,0.85)' : 'rgba(255,255,255,0.08)'; ctx.fill();
    text(ctx, r.icon, x + 15, y + 18, 15, owned ? INK : 'rgba(255,255,255,0.35)', 'center');
  });
  rr(ctx, 520, 576, 240, 60, 16); ctx.fillStyle = BLOOD; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '↻ PLAY AGAIN', 640, 606, 23, '#fff', 'center', 900, 'Arial,sans-serif');
  text(ctx, 'click or press R / Enter', 640, 660, 14, '#d8c9a3', 'center', 400, 'Arial,sans-serif');
  return [{ kind: 'restart', x: 520, y: 576, w: 240, h: 60 }];
}
