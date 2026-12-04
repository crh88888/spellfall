// The round's state and its scoring rules, with no drawing and no browser in it: the target
// word and its letter slots, score, combo, hearts, the 90-second clock, and what happens on
// every catch, mistake and missed letter. Effects (pops, shards, flashes, banners) are kept
// here as plain data for the renderer to draw and age.
import { HEARTS, LEVEL_WORD_LENGTHS, ROUND_SECONDS, SCORE } from './config.js';
import { pick } from './random.js';
import { wordsOfLengths } from './words.js';

export const EVENT_WORD = 1;
export const EVENT_OVER = 2;
export const EVENT_HURT = 4;

export function createRound(random) {
  const state = {
    random,
    word: '',
    clue: '',
    nextIndex: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hearts: HEARTS,
    timeLeft: ROUND_SECONDS,
    level: 1,
    wordsCompleted: 0,
    catches: 0,
    attempts: 0,
    cracks: 0,
    over: false,
    overReason: '',
    feedback: { text: '', kind: '', timer: 0 },
    banner: { text: '', timer: 0 },
    flash: 0,
    effects: [],
  };

  /** Deal the next target word for the current level, with its clue, and clear its slots. */
  function dealWord() {
    const range = LEVEL_WORD_LENGTHS[Math.min(state.level - 1, LEVEL_WORD_LENGTHS.length - 1)];
    const entry = pick(random, wordsOfLengths(range[0], range[1]));
    state.word = entry.word.toUpperCase();
    state.clue = entry.clue;
    state.nextIndex = 0;
  }

  function reset() {
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.hearts = HEARTS;
    state.timeLeft = ROUND_SECONDS;
    state.level = 1;
    state.wordsCompleted = 0;
    state.catches = 0;
    state.attempts = 0;
    state.cracks = 0;
    state.over = false;
    state.overReason = '';
    state.feedback = { text: '', kind: '', timer: 0 };
    state.banner = { text: '', timer: 0 };
    state.flash = 0;
    state.effects.length = 0;
    dealWord();
  }

  function say(text, kind) {
    state.feedback.text = text;
    state.feedback.kind = kind;
    state.feedback.timer = 1.4;
  }

  /** A floating "+points" pop or a burst of shards at a tile's last position. */
  function addEffect(kind, x, y, text, color) {
    state.effects.push({ kind, x, y, text: text ?? '', color: color ?? '', age: 0, life: kind === 'pop' ? 0.9 : 0.55, seed: random() });
  }

  /**
   * Resolve one caught tile. Returns EVENT_* flags. The right letter (the next one the word
   * needs) fills its slot and scores; any other letter is a mistake: combo lost, no points.
   */
  function catchTile(tile) {
    state.attempts += 1;
    const needed = state.word[state.nextIndex];
    if (tile.letter !== needed) {
      state.combo = 0;
      state.flash = 0.45;
      addEffect('shards', tile.x, tile.y, '', '#ff7a6e');
      say(`NOT ${tile.letter} — the word needs ${needed} next`, 'bad');
      return 0;
    }
    state.nextIndex += 1;
    state.catches += 1;
    if (tile.golden) {
      // A golden catch: double letter points, and the streak grows by 2 instead of 1.
      const points = SCORE.letterCatch * SCORE.goldenMultiplier;
      state.combo += 2;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.score += points;
      addEffect('pop', tile.x, tile.y, `GOLDEN +${points}`, '#ffd94d');
      if (state.nextIndex < state.word.length) {
        say(`GOLDEN CATCH x2! Next letter: ${state.word[state.nextIndex]}`, 'good');
        return 0;
      }
    } else {
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.score += SCORE.letterCatch;
      addEffect('pop', tile.x, tile.y, `+${SCORE.letterCatch}`, '#7be382');
      if (state.nextIndex < state.word.length) {
        say(`CAUGHT ${tile.letter}! Next letter: ${state.word[state.nextIndex]}`, 'good');
        return 0;
      }
    }
    const bonus = state.word.length * state.combo * SCORE.wordBonusPerLetterCombo;
    state.score += bonus;
    state.wordsCompleted += 1;
    state.banner = { text: `WORD COMPLETE! ${state.word}  +${bonus}`, timer: 1.5 };
    say('', 'good');
    state.level = state.wordsCompleted + 1;
    dealWord();
    return EVENT_WORD;
  }

  /** A needed letter reached the ground: it cracks the ground and costs a heart. */
  function missNeededLetter(tile) {
    state.hearts -= 1;
    state.cracks += 1;
    state.combo = 0;
    state.flash = 0.45;
    addEffect('shards', tile.x, tile.y, '', '#ffb35c');
    say(`MISSED ${tile.letter}! ${state.hearts} ${state.hearts === 1 ? 'heart' : 'hearts'} left`, 'bad');
    if (state.hearts <= 0) {
      state.over = true;
      state.overReason = 'Out of hearts';
      return EVENT_OVER | EVENT_HURT;
    }
    return EVENT_HURT;
  }

  /** Age the clock, feedback, banner, flash and effects; EVENT_OVER when the clock runs out. */
  function tick(dt) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.feedback.timer > 0) state.feedback.timer = Math.max(0, state.feedback.timer - dt);
    if (state.banner.timer > 0) state.banner.timer = Math.max(0, state.banner.timer - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    for (let index = state.effects.length - 1; index >= 0; index -= 1) {
      const effect = state.effects[index];
      effect.age += dt;
      if (effect.age >= effect.life) state.effects.splice(index, 1);
    }
    if (state.timeLeft <= 0 && !state.over) {
      state.over = true;
      state.overReason = 'Time up';
      return EVENT_OVER;
    }
    return 0;
  }

  /** Round accuracy as a whole percent (100 before the first catch attempt). */
  function accuracy() {
    return state.attempts === 0 ? 100 : Math.round((100 * state.catches) / state.attempts);
  }

  reset();
  return { state, reset, catchTile, missNeededLetter, tick, accuracy, addEffect };
}
