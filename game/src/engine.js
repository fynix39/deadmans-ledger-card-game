// DEADMAN'S LEDGER — rules engine. Trick-taking with a price: every card
// YOU play feeds the house charge; fill the meter and the house cuts you.
// Order of play is the decision: loud cards win tricks and arm the dealer.

import { SUITS, RANKS, cardCost, DEALERS, DUELS, RELICS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function freshDeck(rng) {
  const deck = [];
  for (let suit = 0; suit < 4; suit++)
    for (let rank = 0; rank < 8; rank++)
      deck.push({ id: suit * 8 + rank, suit, rank, cost: cardCost(rank) });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Aggregate every owned relic into the numbers the rules consult.
export function relicMods(owned) {
  const m = { damp: 0, cap: 0, cutGuard: 0, trumpBoost: 0, peek: false, chipsPct: 0,
    heal: 0, maxLife: 0, aceBoost: false, pairBonus: 0, leadBonus: 0,
    chargeSteal: 0, tell: false, luck: 0, lowBoost: 0, followGuard: false, revive: 0 };
  for (const idx of owned) {
    const r = RELICS[idx];
    if (r.kind === 'peek') m.peek = true;
    else if (r.kind === 'aceBoost') m.aceBoost = true;
    else if (r.kind === 'followGuard') m.followGuard = true;
    else if (r.kind === 'tell') m.tell = true;
    else if (r.kind === 'chips') m.chipsPct += r.amount;
    else if (r.kind in m) m[r.kind] += r.amount;
  }
  if (owned.includes(31)) m.tell = true;            // Portrait Eyes
  if (owned.includes(25)) m.chipsPct += 15;          // Séance Candle
  if (owned.includes(11)) m.chipsPct += 10;          // Mirror Shard
  if (owned.includes(32)) m.cap += 1;                // Ledger Page 13
  return m;
}

export function newRun(seed = 1) {
  return {
    seed, rng: makeRng(seed), screen: 'title', duelIndex: 0,
    life: 20, maxLife: 20, chips: 0, relics: [], revivesUsed: 0,
    log: [], lastEvent: '', draft: [], result: null, tricksWonTotal: 0,
  };
}

export function startDuel(run) {
  const duel = DUELS[run.duelIndex % DUELS.length];
  const dealer = DEALERS[duel.dealer];
  const mods = relicMods(run.relics);
  const deck = freshDeck(run.rng);
  run.duel = duel; run.dealer = dealer; run.mods = mods;
  run.trump = SUITS.findIndex((s) => s.id === duel.trump);
  run.hand = deck.slice(0, 5).sort((a, b) => a.suit - b.suit || a.rank - b.rank);
  run.foeHand = deck.slice(5, 10);
  run.table = [];               // [{who:'you'|'foe', card}]
  run.leader = 'you';
  run.tricksYou = 0; run.tricksFoe = 0; run.trickNo = 1;
  run.charge = 0; run.chargeCap = duel.chargeCap + mods.cap;
  run.cardsPlayed = 0; run.luckUsed = false;
  run.message = `${dealer.name} deals at ${duel.table}. Trump is ${SUITS[run.trump].name}.`;
  run.tellLine = mods.tell ? `Tell: ${dealer.tell}.` : '';
  run.screen = 'play';
  return run;
}

export function legalCards(run) {
  if (run.table.length === 0 || run.table[0].who === 'you') return run.hand.slice();
  const led = run.table[0].card.suit;
  const follow = run.hand.filter((c) => c.suit === led);
  return follow.length ? follow : run.hand.slice();
}

function effectiveRank(run, card, who, ledSuit) {
  let v = card.rank;
  if (who === 'you') {
    if (card.suit === run.trump) v += run.mods.trumpBoost;
    if (card.rank <= 1) v += run.mods.lowBoost;
    if (run.table.length === 0) v += run.mods.leadBonus;
    if (run.mods.aceBoost && card.rank === 7 && card.suit === ledSuit) v += 10;
  }
  return v;
}

// Who wins the current two-card trick? Trump beats led suit; off-suit
// discards (almost) never win. Returns 'you' | 'foe'.
export function trickWinner(run) {
  const [first, second] = run.table;
  const led = first.card.suit;
  const score = (play) => {
    const c = play.card;
    if (c.suit === run.trump) return 100 + effectiveRank(run, c, play.who, led);
    if (c.suit === led) return effectiveRank(run, c, play.who, led);
    if (play.who === 'you' && run.mods.followGuard) return effectiveRank(run, c, play.who, led) / 2;
    return -1;
  };
  return score(first) >= score(second) ? first.who : second.who;
}

function feedCharge(run, card) {
  let feed = card.cost;
  if (run.cardsPlayed === 0 && run.relics.includes(0)) feed = 0;        // Widow's Veil
  if (card.rank >= 5) feed -= Math.min(1, run.mods.damp > 0 && run.relics.includes(1) ? 1 : 0);
  if (run.table.length === 0 && run.relics.includes(2)) feed -= 1;      // Muffled Bell
  if (card.rank <= 1 && run.relics.includes(29)) feed = 0;              // Grave Dirt
  feed = Math.max(0, feed);
  run.charge += feed;
  run.cardsPlayed++;
  return feed;
}

// The house collects: when charge fills, the dealer cuts your life.
export function maybeHouseCut(run) {
  if (run.charge < run.chargeCap) return null;
  run.charge = 0;
  const dmg = Math.max(1, run.duel.cut - run.mods.cutGuard - (run.relics.includes(5) ? 1 : 0));
  run.life -= dmg;
  if (run.relics.includes(7)) run.chips += 40;
  run.lastEvent = `HOUSE CUT! ${run.dealer.name} collects ${dmg} life.`;
  run.log.unshift(run.lastEvent);
  return dmg;
}

export function playCard(run, cardId) {
  const i = run.hand.findIndex((c) => c.id === cardId);
  if (i < 0 || run.screen !== 'play') return false;
  if (!legalCards(run).some((c) => c.id === cardId)) {
    run.message = `You must follow ${SUITS[run.table[0].card.suit].name} if you can.`;
    return false;
  }
  const [card] = run.hand.splice(i, 1);
  const feed = feedCharge(run, card);
  run.table.push({ who: 'you', card });
  run.message = `You play ${RANKS[card.rank]}${SUITS[card.suit].glyph} — house charge +${feed}.`;
  maybeHouseCut(run);
  if (run.life <= 0) return endRun(run, false);
  if (run.table.length === 2) return resolveTrick(run);
  return foeTurn(run);
}

// Dealer AI: follow suit cheaply when losing, trump in when the pot of the
// trick is worth it, dump low off-suit otherwise. skill = how often optimal.
export function foeChoose(run) {
  const hand = run.foeHand;
  const led = run.table.length ? run.table[0].card : null;
  const byRank = (a, b) => a.rank - b.rank;
  let best;
  if (!led) {
    const nonTrump = hand.filter((c) => c.suit !== run.trump).sort(byRank);
    best = nonTrump.length ? nonTrump[Math.floor(nonTrump.length / 2)] : hand.slice().sort(byRank)[0];
  } else {
    const follow = hand.filter((c) => c.suit === led.suit).sort(byRank);
    const winners = follow.filter((c) => c.rank > led.rank || led.suit !== run.trump && c.suit === run.trump);
    const trumpWinners = hand.filter((c) => c.suit === run.trump && led.suit !== run.trump).sort(byRank);
    if (follow.length && winners.length && (run.tricksFoe >= 2 || led.rank >= 4)) best = winners[0];
    else if (follow.length) best = follow[0];
    else if (trumpWinners.length && led.rank >= 3) best = trumpWinners[0];
    else best = hand.filter((c) => c.suit !== run.trump).sort(byRank)[0] || hand.slice().sort(byRank)[0];
  }
  if (run.rng() > run.dealer.skill) {
    const legal = led && hand.some((c) => c.suit === led.suit)
      ? hand.filter((c) => c.suit === led.suit) : hand;
    return legal[Math.floor(run.rng() * legal.length)];
  }
  return best;
}

export function foeTurn(run) {
  if (!run.foeHand.length) return run;
  const card = foeChoose(run);
  run.foeHand.splice(run.foeHand.indexOf(card), 1);
  run.table.push({ who: 'foe', card });
  run.message = `${run.dealer.name} plays ${RANKS[card.rank]}${SUITS[card.suit].glyph}.`;
  if (run.table.length === 2) return resolveTrick(run);
  return run;
}

export function resolveTrick(run) {
  let winner = trickWinner(run);
  const pair8 = run.table.every((p) => p.card.rank === 1);
  if (winner === 'foe' && run.mods.luck && !run.luckUsed) {
    run.luckUsed = true;
    const roll = 1 + Math.floor(run.rng() * 6);
    if (roll >= 7 - run.mods.luck) { winner = 'you'; run.lastEvent = `Bone dice roll ${roll} — the trick is yours after all!`; }
  }
  if (winner === 'you') {
    run.tricksYou++; run.tricksWonTotal++;
    if (pair8 && run.mods.pairBonus) { run.chips += run.mods.pairBonus; run.lastEvent = `Dead Man's Hand! Pair of 8s pays ${run.mods.pairBonus} chips.`; }
    if (run.mods.chargeSteal) run.charge = Math.max(0, run.charge - run.mods.chargeSteal);
    run.leader = 'you';
  } else { run.tricksFoe++; run.leader = 'foe'; }
  run.log.unshift(`Trick ${run.trickNo}: ${winner === 'you' ? 'you take it' : run.dealer.name + ' takes it'} (${run.tricksYou}–${run.tricksFoe}).`);
  run.lastTrick = { plays: run.table.slice(), winner };
  run.table = []; run.trickNo++;
  if (run.trickNo > 5 || run.tricksYou === 3 || run.tricksFoe === 3) return endDuel(run);
  if (run.leader === 'foe') return foeTurn(run);
  run.message = 'Your lead. Quiet cards starve the house; loud cards arm it.';
  return run;
}

export function endDuel(run) {
  const won = run.tricksYou > run.tricksFoe;
  if (won) {
    const pot = Math.round(run.duel.pot * (1 + run.mods.chipsPct / 100));
    run.chips += pot;
    run.life = Math.min(run.maxLife, run.life + 1); // the house lets winners breathe
    run.lastEvent = `Duel ${run.duel.n} won — pot ${pot} chips.`;
  } else {
    const dmg = Math.max(1, run.duel.cut - 2);
    run.life -= dmg;
    run.lastEvent = `Duel ${run.duel.n} lost — ${run.dealer.name} takes ${dmg} life.`;
  }
  run.log.unshift(run.lastEvent);
  if (run.life <= 0) return endRun(run, false);
  if (run.duelIndex >= DUELS.length - 1) return endRun(run, true);
  // A relic draft every third duel; other duels pay chips and move on.
  if ((run.duelIndex + 1) % 3 !== 0) {
    run.life = Math.min(run.maxLife, run.life + relicMods(run.relics).heal);
    run.duelIndex++;
    return startDuel(run);
  }
  // Draft 1 of 3 relics you do not own yet (or heal if the vault is empty).
  const pool = RELICS.map((_, i) => i).filter((i) => !run.relics.includes(i));
  run.draft = [];
  for (let k = 0; k < 3 && pool.length; k++)
    run.draft.push(pool.splice(Math.floor(run.rng() * pool.length), 1)[0]);
  run.screen = 'draft';
  return run;
}

export function pickRelic(run, idx) {
  if (idx != null && run.draft.includes(idx)) {
    run.relics.push(idx);
    const r = RELICS[idx];
    if (r.kind === 'maxLife') { run.maxLife += r.amount; run.life += r.amount; }
    run.log.unshift(`Relic claimed: ${r.name} — ${r.text}`);
  }
  const mods = relicMods(run.relics);
  run.life = Math.min(run.maxLife, run.life + mods.heal);
  run.duelIndex++;
  return startDuel(run);
}

export function endRun(run, won) {
  if (!won && run.mods && run.mods.revive > run.revivesUsed) {
    run.revivesUsed++;
    run.life = run.relics.includes(35) ? 6 : 1;
    run.lastEvent = 'Death is erased from the ledger — you play on!';
    run.screen = 'draft';
    run.draft = [];
    return run;
  }
  run.screen = won ? 'win' : 'loss';
  run.result = { won, chips: run.chips, duels: run.duelIndex + 1, relics: run.relics.length };
  return run;
}

export { SUITS, RANKS, DEALERS, DUELS, RELICS };
