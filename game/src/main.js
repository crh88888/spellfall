// Boot and the one loop: input is read every frame, the round advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The
// game moves between four screens: title, play, paused and round over.
//
// ?seed=N fixes the word and tile pattern. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createRound, EVENT_OVER, EVENT_WORD } from './state.js';
import { createFalling } from './falling.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, END_BUTTON, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const round = createRound(createRandom(seed));
const falling = createFalling(round);
const renderer = createRenderer(canvas);
const scene = { round, falling, tiles: falling.tiles, isNeeded: falling.isNeeded, accuracy: round.accuracy };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const staged = stageShot(name, scene);
  let painted = 0;
  function paint() {
    renderer.draw(scene, staged.screen, staged.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toField);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    round.reset();
    falling.clear();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. Spell ${round.state.word}. Catch its letters in order.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (round.state.score > best) {
      best = round.state.score;
      saveBest(best);
    }
    announce(`Round over. Score ${round.state.score}. ${round.state.wordsCompleted} words. Press Space to play again.`);
  }

  function inButton(x, y) {
    return x >= END_BUTTON.x && x <= END_BUTTON.x + END_BUTTON.width && y >= END_BUTTON.y && y <= END_BUTTON.y + END_BUTTON.height;
  }

  function handleCatches() {
    const requests = input.takeCatches();
    for (const request of requests) {
      if (screen === SCREEN_OVER && request.x !== undefined && inButton(request.x, request.y)) {
        startGame();
        return;
      }
      if (screen !== SCREEN_PLAY) continue;
      const tile = request.letter !== undefined ? falling.lowestWithLetter(request.letter) : falling.tileAt(request.x, request.y);
      if (tile === null) continue;
      tile.active = false;
      if (round.catchTile(tile) & EVENT_WORD) falling.clear();
      if (round.state.over) {
        endGame();
        return;
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    let events = falling.step(STEP);
    events |= round.tick(STEP);
    if (events & EVENT_WORD) falling.clear();
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleCatches();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(scene, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting letters fall unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('SPELLFALL. Click or press Space to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
