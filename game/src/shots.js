// DEADMAN'S LEDGER — deterministic screenshot states (?shot=cover|title|win|loss).
// Each builds a real run through the engine, then deals a fixed, legible
// moment: the cover is a late-ledger duel mid-trick with the charge meter
// nearly full — the decision the whole game is about, in one frame.

import { newRun, startDuel } from './engine.js';

const C = (suit, rank, cost) => ({ id: suit * 8 + rank, suit, rank, cost });

function coverRun() {
  const run = newRun(145);
  run.duelIndex = 144;                       // duel 145/240, Madame Vesper
  run.relics = [0, 3, 5, 8, 10, 13, 14, 20, 22, 24, 27, 32];       // Grave Wax, Gloves, Marked Deck, Golden Molar, Candle, House Key
  run.life = 13; run.maxLife = 20; run.chips = 4280; run.tricksWonTotal = 231;
  startDuel(run);
  run.hand = [C(0, 7, 3), C(1, 6, 3), C(1, 3, 2), C(2, 2, 2), C(3, 1, 1)]; // A♠ K♥ 10♥ 9♦ 8♣
  run.foeHand = [C(0, 5, 3), C(2, 7, 3), C(3, 4, 2), C(1, 0, 1)];          // seen via Marked Deck
  run.table = [{ who: 'foe', card: C(1, 5, 3) }];                          // Vesper led Q♥
  run.leader = 'foe'; run.tricksYou = 2; run.tricksFoe = 1; run.trickNo = 4;
  run.charge = 8; run.chargeCap = 10;
  run.lastEvent = '⚠ Vesper hums — her tell: trump is coming!';
  run.message = 'Follow hearts: K♥ wins the trick but feeds +3 and triggers the House Cut. 10♥ is quiet… and loses.';
  run.log = [
    'Trick 3: you take it (2–1).',
    'House Key drains 2 charge.',
    'Trick 2: Madame Vesper takes it (1–1).',
    'Relic claimed: Marked Deck.',
    'Duel 144 won — pot 690 chips.',
  ];
  return run;
}

function endRunState(won) {
  const run = newRun(won ? 240 : 58);
  run.duelIndex = won ? 239 : 57;
  run.relics = won ? [0, 3, 5, 8, 10, 13, 14, 16, 20, 22, 24, 27, 32, 33]
    : [3, 12, 14, 20, 22];
  run.life = won ? 9 : 0; run.maxLife = won ? 25 : 20;
  run.chips = won ? 18450 : 2310; run.tricksWonTotal = won ? 512 : 121;
  startDuel(run);
  run.life = won ? 9 : 0;
  run.screen = won ? 'win' : 'loss';
  run.result = { won, chips: run.chips, duels: won ? 240 : 58, relics: run.relics.length };
  run.lastEvent = won ? 'Duel 240 won — pot 1,890 chips.' : 'HOUSE CUT! The dealer collects the last of you.';
  return run;
}

export function shotState(name) {
  if (name === 'cover') return coverRun();
  if (name === 'win') return endRunState(true);
  if (name === 'loss') return endRunState(false);
  return null; // title = a fresh run on the title screen
}
