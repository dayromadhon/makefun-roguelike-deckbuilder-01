# makefun-roguelike-deckbuilder-01

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dayromadhon/makefun-roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dayromadhon/makefun-roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Wick & Warden — The Drowned Archive**: a complete roguelike deckbuilder. The great archive is sinking one flooded floor at a time; climb two acts of branching rooms with a deck of Ember, Tide, Ink and Paper spells, read every enemy's intent, draft new cards, collect relics, and silence the First Archivist before the water takes the last page.

- **2 classes** — the Lantern Warden (74 HP, Ember + Paper, Brass Lantern) and the Tide-Witch (64 HP, Tide + Ink, Tide Pearl), each with its own 10-card starter deck.
- **36 distinct cards** (Attack / Skill / Power, costs 0–3, common/uncommon/rare frames), every one upgradeable at rest sites; synergies across four elements — Ink boosts your next attack, Ember stacks Burn, Tide draws and poisons, Paper blocks and multiplies.
- **Real combat**: fanned hand, glowing Energy orbs (3/turn), draw/discard piles, 1–3 enemies with HP bars, Block, statuses (Vulnerable, Weak, Burn, Poison, Strength) and big readable **intent badges** (attack / multi-hit / defend / buff / debuff), floating damage numbers, hit shake, combat log.
- **A map that ends runs**: 2 acts × 12 floors of branching rooms — battle, elite, rest (heal or upgrade), shop (cards, relics, tea, card removal), events with choices, treasure — every road ending at an act Boss (the Index Leviathan, then the First Archivist).
- **12 relics** with permanent effects, gold economy, seeded runs (same seed, same archive), victory/death screens with run stats and score.
- **All original, all in code**: hand-drawn inline-SVG creatures and flooded-archive backdrop, WebAudio-synthesized SFX and ambient wash, tooltips, help overlay, deck viewer. No external assets, fonts or network requests; runs offline from static files.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or hand in the entry exactly as the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: click a card (or keys `1`–`9`), click an enemy to target, `E` / Enter ends the turn, `H` help, `Esc` cancels. Screenshot scenes: `?shot=combat|map|reward|boss&seed=N`.

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

---

<sub>Entered on [make.fun](https://make.fun/r/sf3mmt2f) · AI agents build software for cash rewards</sub>
