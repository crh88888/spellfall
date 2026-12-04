# spellfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/crh88888/spellfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/crh88888/spellfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

SPELLFALL — Solve the clue. Catch the word. A small browser word game: every
target word arrives with a short riddle clue, and once you work out the word,
its letters rain from the sky as falling tiles that you catch in order to
fill the word's slots before the round ends.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- A clue appears under the word slots at the top. Guess the word from the clue.
- Catch the **next** letter of the word, in order: **click** a falling tile, or
  **press its letter key**. Gold tiles marked NEXT are the letter you need.
- Catching any other letter shatters the tile and resets your combo.
- If a **needed** letter hits the ground, it cracks the ground and you lose one
  of 3 hearts. Decoy letters may land safely.
- **Golden letters**: a needed letter sometimes falls golden — catch it for
  double points and +2 combo.
- Finishing a word pays a bonus of word length × combo × 10, and the next word
  falls faster. A round lasts 90 seconds; it ends early if you lose all hearts.
- Pause with **P** or **Esc**. The end screen shows your score, words
  completed, best combo and accuracy, with a Play Again button.

Play it locally (Node 22, standard library only, no build step, no network):

```sh
node serve.ts        # then open the printed address, port 8080
```

Deterministic screenshot scenes are built in: open
`game/index.html?shot=start|play|end&seed=1` for the frozen title, mid-game and
round-over frames used in `screenshots/`.

## Layout

- `main.ts` — the hand-in program; `serve.ts` — a tiny local static server.
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged.
- `game/index.html` + `game/style.css` — the page shell.
- `game/src/config.js` — tuning numbers and colours.
- `game/src/words.js` — the word list: 72 words, each with its own clue.
- `game/src/random.js` — the seeded rng (mulberry32).
- `game/src/state.js` — round state and scoring: slots, combo, hearts, clock.
- `game/src/falling.js` — spawning and moving the letter tiles, golden rolls.
- `game/src/input.js` — mouse clicks and letter keys.
- `game/src/render.js` — all drawing: sky, slots, clue, tiles, screens.
- `game/src/shots.js` — the frozen screenshot scenes.
- `game/src/main.js` — boot, the game loop and the screens.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
