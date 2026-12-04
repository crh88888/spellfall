// The screenshot scenes behind ?shot=start|play|end. Each one builds a real round and stages
// it by hand — a word half spelled, tiles mid-fall, a finished round's stats — so the frame
// is exactly what play looks like, and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function placeTile(falling, index, letter, x, y, speed, golden) {
  const tile = falling.tiles[index];
  tile.active = true;
  tile.letter = letter;
  tile.x = x;
  tile.y = y;
  tile.speed = speed;
  tile.wobble = index * 1.3;
  tile.golden = golden === true;
}

/** Set the scene (round + falling) to the named shot and return the screen and best score. */
export function stageShot(name, scene) {
  const { round, falling } = scene;
  round.reset();
  falling.clear();
  const state = round.state;

  if (name === 'play') {
    state.word = 'GARDEN';
    state.clue = 'A place where flowers and herbs grow';
    state.nextIndex = 3;
    state.score = 340;
    state.combo = 3;
    state.bestCombo = 4;
    state.hearts = 2;
    state.cracks = 1;
    state.timeLeft = 47;
    state.level = 2;
    state.wordsCompleted = 1;
    state.catches = 11;
    state.attempts = 13;
    state.feedback = { text: 'CAUGHT G! Next letter: D', kind: 'good', timer: 1.4 };
    placeTile(falling, 0, 'D', 350, 320, 150, true);
    placeTile(falling, 1, 'E', 540, 190, 170);
    placeTile(falling, 2, 'X', 720, 430, 140);
    placeTile(falling, 3, 'A', 890, 260, 165);
    placeTile(falling, 4, 'R', 1030, 520, 155);
    placeTile(falling, 5, 'N', 210, 500, 145);
    placeTile(falling, 6, 'T', 620, 590, 175);
    round.addEffect('pop', 470, 250, '+10', '#7be382');
    return { screen: SCREEN_PLAY, best: 340 };
  }

  if (name === 'end') {
    state.word = 'RAINBOW';
    state.clue = 'An arc of colours after rain and sun together';
    state.nextIndex = 5;
    state.score = 1280;
    state.combo = 0;
    state.bestCombo = 6;
    state.hearts = 1;
    state.cracks = 2;
    state.timeLeft = 0;
    state.level = 8;
    state.wordsCompleted = 7;
    state.catches = 52;
    state.attempts = 60;
    state.over = true;
    state.overReason = 'Time up';
    placeTile(falling, 0, 'W', 240, 240, 190);
    placeTile(falling, 1, 'B', 1010, 360, 200);
    placeTile(falling, 2, 'S', 830, 150, 185);
    return { screen: SCREEN_OVER, best: 1280 };
  }

  return { screen: SCREEN_TITLE, best: 0 };
}
