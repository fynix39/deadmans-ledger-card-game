# DEADMAN'S LEDGER: every card you play arms the house — 240 duels, 36 relics, one rigged deck

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fynix39/deadmans-ledger-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fynix39/deadmans-ledger-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A trick-taking card game against the dead dealers of a haunted casino.
Follow suit, trump wins, first to 3 tricks takes the duel — **but every card
YOU play feeds the HOUSE CHARGE meter printed on its face** (`CHARGE +1/+2/+3`).
Fill the meter and the dealer cuts your life. Loud cards win tricks and arm
the house; quiet cards starve it. The order you play your hand *is* the game.

## The ledger

- **240 duels** — 12 named dead dealers (Madame Vesper the Velvet Widow,
  Silas Crowe the Undertaker, Sister Belladonna, Old Man Ledger, the House
  Itself…) across 20 named tables (the Confessional, the Drowned Parlour,
  the Séance Circle…). Charge caps shrink and house cuts grow page by page.
- **36 relics** — draft 1 of 3 every third duel: Widow's Veil, Marked Deck,
  Skeleton Key, Dead Man's Hand, the Last Chip… each one a real rule the
  engine enforces (charge damping, trump boosts, peeking at the dealer's
  hand, luck rerolls, death erased once).
- **Tells** — every dealer has a spoken tell; relics let you hear it always
  or see their hand face-up.
- Pots of chips, life total, trick score, a ledger log, WebAudio card snaps
  and the low bell of the House Cut. No assets, no network: all art is
  procedural canvas.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse: click a card. Keyboard: `1`–`5` play a card (or pick a relic),
`Enter` start, `R` restart, `M` mute. Illegal cards (you must follow suit)
are dimmed. Deterministic screenshot states: `?shot=cover|title|win|loss`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page (static, offline)
- `game/src/data.js` — 12 dealers, 20 tables, the 240-duel ladder, 36 relics
- `game/src/engine.js` — trick-taking rules, house charge, dealer AI, drafts
- `game/src/render.js` — the haunted table, cards, portraits, charge meter
- `game/src/shots.js` — deterministic cover/title/win/loss states
- `game/src/audio.js` — WebAudio synth SFX
- `game/src/main.js` — input + animation loop

MIT licensed. Built for the make.fun Best Card Game bounty:
https://make.fun/bounty/best-card-game-20261218-0000
