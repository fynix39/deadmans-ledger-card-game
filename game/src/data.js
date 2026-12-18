// DEADMAN'S LEDGER — the haunted house's books: every opponent, table, duel
// and relic the game can deal. 12 named dealers x 20 named tables = the 240
// duels of the ledger; 36 relics, each one a real rule the engine enforces.

export const SUITS = [
  { id: 'spades', glyph: '♠', name: 'Spades', color: '#23202e' },
  { id: 'hearts', glyph: '♥', name: 'Hearts', color: '#a31621' },
  { id: 'diamonds', glyph: '♦', name: 'Diamonds', color: '#b3540e' },
  { id: 'clubs', glyph: '♣', name: 'Clubs', color: '#14532d' },
];
export const RANKS = ['7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// cost = how much house charge a card feeds the dealer when YOU play it.
// Low cards are quiet; face cards are loud. That is the whole game.
export function cardCost(rankIndex) { return rankIndex < 2 ? 1 : rankIndex < 5 ? 2 : 3; }

export const DEALERS = [
  { name: 'Madame Vesper', title: 'the Velvet Widow', tell: 'she hums when trump is coming', hue: 275, veil: true, skill: 0.72, cut: 4 },
  { name: 'Silas Crowe', title: 'the Undertaker', tell: 'he taps the coffin twice before a king', hue: 210, hat: 'top', skill: 0.66, cut: 3 },
  { name: 'The Pale Croupier', title: 'dealer of Table Zero', tell: 'his gloves glow before he trumps', hue: 160, veil: false, skill: 0.78, cut: 5 },
  { name: 'Auntie Morrow', title: 'keeper of lost coats', tell: 'she folds a napkin when she is weak', hue: 20, hat: 'bonnet', skill: 0.58, cut: 3 },
  { name: 'Captain Rook', title: 'drowned at the faro table', tell: 'seaweed drips faster when he bluffs', hue: 195, hat: 'cap', skill: 0.7, cut: 4 },
  { name: 'Sister Belladonna', title: 'the poisoned confessor', tell: 'her rosary stills before an ace', hue: 330, veil: true, skill: 0.8, cut: 5 },
  { name: 'Old Man Ledger', title: 'he wrote your name first', tell: 'his pen scratches louder on a strong hand', hue: 45, hat: 'top', skill: 0.84, cut: 6 },
  { name: 'The Twins Fenn', title: 'two hands, one grave', tell: 'they finish each other\u2019s sentences when holding trump', hue: 120, hat: 'cap', skill: 0.74, cut: 4 },
  { name: 'Baroness Ash', title: 'burned with her casino', tell: 'embers rise when her charge is near full', hue: 8, veil: true, skill: 0.82, cut: 6 },
  { name: 'Professor Coffin', title: 'lecturer in dead odds', tell: 'he adjusts his spectacles before counting cards', hue: 250, hat: 'top', skill: 0.76, cut: 5 },
  { name: 'Little Miss Ruin', title: 'she never grew older', tell: 'she giggles only when she cannot follow suit', hue: 300, hat: 'bonnet', skill: 0.68, cut: 4 },
  { name: 'The House Itself', title: 'the last page of the ledger', tell: 'the chandelier sways toward its strongest suit', hue: 0, veil: true, skill: 0.9, cut: 7 },
];

export const TABLES = [
  'the Widow\u2019s Table', 'Table of Small Hours', 'the Sunken Faro', 'the Candlelit Corner',
  'the Mirror Table', 'the Drowned Parlour', 'the Ivory Vault', 'the Séance Circle',
  'the Ashen Roulette', 'the Portrait Gallery', 'the Clockless Room', 'the Velvet Pit',
  'the Confessional', 'the Last Balcony', 'the Bone-White Table', 'the Flooded Cellar',
  'the Gilded Coffin', 'the Whispering Booth', 'the Final Ledger Desk', 'the House Table',
];

// The 240-duel ladder: dealer rotates every table, difficulty (charge cap
// shrinks, house cut grows) climbs with the page of the ledger.
export const DUELS = [];
for (let page = 0; page < 20; page++) {
  for (let seat = 0; seat < 12; seat++) {
    const dealer = DEALERS[(seat + page) % 12];
    DUELS.push({
      n: page * 12 + seat + 1,
      dealer: (seat + page) % 12,
      table: TABLES[page],
      trump: SUITS[(page + seat) % 4].id,
      chargeCap: Math.max(7, 12 - Math.floor(page / 2)),
      cut: dealer.cut + Math.floor(page / 5),
      pot: 120 + page * 60 + seat * 15,
    });
  }
}

// 36 relics. kind drives the engine; amount is its strength. Draft 1 of 3
// after every duel you survive.
const R = (name, icon, kind, amount, text) => ({ name, icon, kind, amount, text });
export const RELICS = [
  R('Widow\u2019s Veil', '◐', 'damp', 1, 'Your first card each duel feeds no charge.'),
  R('Iron Rosary', '✚', 'damp', 1, 'Face cards feed 1 less charge.'),
  R('Muffled Bell', '♪', 'damp', 2, 'Every card you play feeds 1 less charge (min 0) on tricks you lead.'),
  R('Grave Wax', '⬢', 'cap', 2, 'House charge cap +2.'),
  R('Lead Coffin Lid', '▦', 'cap', 3, 'House charge cap +3.'),
  R('Salt Circle', '◎', 'cap', 2, 'House charge cap +2 and cuts hurt 1 less.'),
  R('Silver Stake', '†', 'cutGuard', 2, 'House Cut steals 2 less life.'),
  R('Funeral Coin', '◉', 'cutGuard', 1, 'House Cut steals 1 less life, pays you 40 chips.'),
  R('Pallbearer\u2019s Gloves', '✋', 'trumpBoost', 2, 'Your trump cards count +2 rank.'),
  R('Trumpet of Ash', '♬', 'trumpBoost', 3, 'Your trump cards count +3 rank.'),
  R('Marked Deck', '♠', 'peek', 1, 'You see the dealer\u2019s hand face-up.'),
  R('Mirror Shard', '◇', 'peek', 1, 'You see the dealer\u2019s hand; +10% chips.'),
  R('Chipped Tooth', '🦷', 'chips', 25, '+25% chips from every pot.'),
  R('Golden Molar', '★', 'chips', 50, '+50% chips from every pot.'),
  R('Widow\u2019s Dowry', '♥', 'heal', 3, 'Heal 3 life after each duel.'),
  R('Embalmer\u2019s Tonic', '⚗', 'heal', 2, 'Heal 2 life after each duel.'),
  R('Second Heart', '❤', 'maxLife', 5, '+5 max life, heal 5 now.'),
  R('Borrowed Years', '⌛', 'maxLife', 8, '+8 max life, heal 8 now.'),
  R('Ace in the Sleeve', 'A', 'aceBoost', 4, 'Your aces cannot lose a trick they follow.'),
  R('Dead Man\u2019s Hand', '✦', 'pairBonus', 150, 'Winning a trick with a pair of 8s pays 150 chips.'),
  R('Candle Stub', '🕯', 'leadBonus', 1, 'Cards you lead count +1 rank.'),
  R('Chandelier Crystal', '◆', 'leadBonus', 2, 'Cards you lead count +2 rank.'),
  R('House Key', '⚿', 'chargeSteal', 2, 'Winning a trick drains 2 house charge.'),
  R('Skeleton Key', '🗝', 'chargeSteal', 3, 'Winning a trick drains 3 house charge.'),
  R('Ouija Planchette', '☾', 'tell', 1, 'The dealer\u2019s tell is always spoken aloud.'),
  R('Séance Candle', '✧', 'tell', 1, 'Tell spoken aloud; +15% chips.'),
  R('Bone Dice', '⚄', 'luck', 1, 'Once per duel, a lost trick is replayed in your favour on a 6.'),
  R('Loaded Dice', '⚅', 'luck', 2, 'Luck reroll succeeds on 5 or 6.'),
  R('Coffin Nail', '📌', 'lowBoost', 3, 'Your 7s and 8s count +3 rank.'),
  R('Grave Dirt', '✿', 'lowBoost', 2, 'Your 7s and 8s count +2 rank and feed no charge.'),
  R('Velvet Rope', '〰', 'followGuard', 1, 'When you cannot follow suit, your card still counts half rank.'),
  R('Portrait Eyes', '👁', 'peek', 1, 'Dealer hand face-up; tells always spoken.'),
  R('Ledger Page 13', '▤', 'chips', 35, '+35% chips; charge cap +1.'),
  R('The Last Chip', '⬤', 'revive', 1, 'Once per run, death leaves you at 1 life instead.'),
  R('Widow\u2019s Kiss', '💋', 'heal', 4, 'Heal 4 life after each duel.'),
  R('Name in Pencil', '✎', 'revive', 1, 'Once per run, erase your death: back to 6 life.'),
];
