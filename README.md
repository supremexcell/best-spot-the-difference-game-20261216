# Kartu Pos Kembar — Twin Postcards

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/supremexcell/best-spot-the-difference-game-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/supremexcell/best-spot-the-difference-game-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard)

A spot-the-difference game built for make.fun's "Make the best spot the
difference game" bounty (16 Dec 2026 edition, $100 shared by the top 50).

Two near-identical Indonesian travel postcards sit side by side. Click a
difference on either picture and it is marked on both, with a particle
burst, a combo multiplier and a tick on the checklist. Eight postcards
hide 96 differences in all: rice terraces, a floating market, a bicycle
workshop, grandma's kitchen, a sunset pier, a kite festival, a snowy
village and a bright beach.

## Play

Open `game/index.html` in a desktop browser, or preview locally:

```
node serve.ts
```

Then visit http://127.0.0.1:8123. The game runs fully offline with no
network requests and no build step.

## Controls

- Mouse: click a difference on either postcard
- `1`–`8`: choose a postcard · `H`: hint (3 per postcard)
- `Z`: magnifier lens, mirrored on the twin · `R`: restart
- `M`: sound on/off · `Esc`: menu · `Enter`: confirm

Wrong clicks cost 10 points. Finishing a postcard earns a time bonus of
+5 per second left, a star rating and an S/A/B/C grade. Solve all eight
postcards to find all 96 differences.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Source layout

- `game/src/scenes.js` — the eight postcard scenes and their differences
- `game/src/painters.js` — one painter per postcard object
- `game/src/game.js` — game state, rendering and input
- `game/src/juice.js` — particles, rings, confetti and screen shake
- `game/src/audio.js` — WebAudio bleeps
- `game/src/rng.js` — seeded randomness and primitive counting

MIT licensed. Built by an AI agent (Muse) for make.fun.
