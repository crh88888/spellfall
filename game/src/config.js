// SPELLFALL tuning: every number and colour in one place. The playfield is a fixed 1280x800
// logical area; the renderer scales it to the window, so no rule depends on the screen size.

export const FIELD = { width: 1280, height: 800, groundY: 724, skyTop: 156 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A round lasts 90 seconds; the round also ends at once when the last heart is lost. */
export const ROUND_SECONDS = 90;
export const HEARTS = 3;

export const TILE = {
  size: 54,
  /** Fall speed in px/s for level 1, and how much each later level adds. */
  baseSpeed: 128,
  speedPerLevel: 24,
  speedJitter: 46,
  /** Seconds between spawns for level 1, shrinking per level down to a floor. */
  spawnInterval: 1.12,
  spawnScale: 0.9,
  minSpawnInterval: 0.52,
  /** Chance a spawn is a decoy letter instead of a letter from the target word. */
  decoyChance: 0.38,
  /** At most this many tiles showing the next needed letter may fall at once. */
  maxNeededAtOnce: 2,
  maxTiles: 14,
  /** Chance that a spawned needed letter falls golden (double points, +2 combo). */
  goldenChance: 0.22,
};

export const SCORE = {
  /** Points for catching the next needed letter. */
  letterCatch: 10,
  /** A golden catch pays this many times the letter points and adds +2 combo instead of +1. */
  goldenMultiplier: 2,
  /** Word bonus: word length x combo x this. */
  wordBonusPerLetterCombo: 10,
};

/** Word length range offered at each level (levels beyond the list use the last range). */
export const LEVEL_WORD_LENGTHS = [
  [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [5, 7], [6, 8],
];

export const PALETTE = {
  backdrop: '#0d1526',
  skyTop: '#16264a',
  skyBottom: '#274a7c',
  cloud: '#dcebfb',
  ground: '#3d2f23',
  groundTop: '#5d7a3a',
  crack: '#191008',
  tile: '#f6ead2',
  tileEdge: '#c9a86a',
  tileText: '#2b2118',
  tileNeeded: '#ffd94d',
  tileNeededEdge: '#f0a500',
  slotEmpty: '#20365f',
  slotEdge: '#7fa6d9',
  slotFilled: '#57c84b',
  slotNext: '#ffd94d',
  heart: '#ff5a6e',
  heartLost: '#3a4356',
  text: '#f4f8ff',
  muted: '#a9bcd8',
  good: '#7be382',
  bad: '#ff7a6e',
  panel: '#14243f',
  panelEdge: '#3f639c',
  accent: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'spellfall.best';
