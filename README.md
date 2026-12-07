# The Last Light of Marrow Bay

[![make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000/badge.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node 22](https://img.shields.io/badge/Node-22-green.svg)](https://nodejs.org/)

A complete point-and-click adventure: Bram the lighthouse keeper has one
evening left to relight the great lamp before the storm eats the coast — and
the only one who knows where the key went is Pippin, a gull who does not work
on an empty stomach.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Mouse and keyboard, desktop Chrome, fully offline — no network requests, no
libraries. Click to walk; hotspots fire when Bram arrives. Select an inventory
item, then click a hotspot to use it on. Space / Enter confirms, P pauses,
R restarts.

## The game

- **2 painted scenes** — the Lamp Room and the Cliff Path, both drawn in code
  (canvas, no image assets), with a sweeping lamp beam once the light is lit.
- **3 puzzles in one chain** — feed the gull a smoked fish → the brass key →
  unlock the lamp hatch (1/3) → oil the lamp (2/3) → strike a match (3/3).
- **1 remembering NPC** — Pippin the gull remembers whether you fed him; his
  dialogue changes, and he only gives up the key after the fish.
- **10 hotspots** — the great lamp, the gull, his nest, the oil can, the
  matchbox, the cliff-path door, the fish barrel, the signpost, the tide pool,
  the tower door. Every one has a look line and a use/talk/take verb.
- **Dialogue + inventory** — a dialogue box with word-wrapped lines and an
  inventory strip (4 items: Smoked Fish, Oil Can, Box of Matches, Brass Key).
- **Synthesised sound** — WebAudio SFX (pickup, gull cry, solve chime, win),
  no audio files.
- **Deterministic** — `?seed=N` fixes the random pattern; `?shot=start|play|end`
  stages the title, mid-game, and win scenes for screenshots.

## Verified

- **Full live playthrough wins 3/3 puzzles in 0:20** (headless Chrome, real
  clicks: start → cliff path → take fish → back inside → talk to Pippin →
  feed fish → take brass key → key unlocks hatch → take oil → oil the lamp →
  take matches → strike match → WIN).
- **0 console errors, 0 exceptions, 0 failed requests** across the playthrough
  and all three screenshot scenes.
- **Duel-tested against 2 sibling candidates** (same engine, different stories:
  a midnight bakery and a cartographer's last map) — Marrow Bay won both
  pairings: the lamp is the clearest focal point, each puzzle step visibly
  changes the lamp's state, and the win transforms the whole room.
- **Dossier byte-identical across two runs** of `main.ts` (see Verification).

## Files

- `game/` — the playable game: `index.html` + `src/` (engine: `config.js`,
  `random.js`, `audio.js`, `world.js`, `render.js`, `input.js`, `shots.js`,
  `main.js`; story: `story.js` — scenes, hotspots, items, dialogue, puzzles).
- `screenshots/` — 3 real renders of the game's own code (1280×720 JPEG):
  `1-play.jpg` (cover: mid-puzzle, keeper by the lamp, gull mid-sentence, 2
  items in the inventory), `2-start.jpg` (title over the dark lamp room),
  `3-end.jpg` (the light is lit, beam sweeping).
- `main.ts` — entrypoint: stages `game/` + `screenshots/` and writes
  `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — vendored make.fun library, copied unchanged.
- `serve.ts` — local dev server. `shots.json` — the screenshot scenes.

## Verification

- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (twice):
  dossier.json byte-identical both runs, sha256
  `57d70fbf68720ad6ebfddf4b82b43bffa7ea64b139ef5c916dbd781e830c5108`.
- Screenshots re-taken from the assembled entry with seed 7
  (`?shot=start|play|end`): 1-play.jpg 83,957 B, 2-start.jpg 80,899 B,
  3-end.jpg 83,820 B — identical sizes to the builder's first capture.
- Live playthrough re-run against the assembled entry: WIN 3/3 in 0:20,
  phase "over", 0 console errors, 0 exceptions, 0 failed requests
  (win frame saved as the playtest's live-win capture).
