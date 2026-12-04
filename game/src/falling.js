// The falling letter tiles: a small pool, spawning and movement. Spawning favours the letters
// of the target word (the next needed letter most of all) and mixes in decoys; a tile's letter
// is "needed" exactly while it matches the word's next open slot. Landing is resolved here: a
// needed letter cracks the ground and costs a heart (through the round), a decoy just crumbles.
import { FIELD, TILE } from './config.js';
import { pick } from './random.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function createFalling(round) {
  const tiles = [];
  for (let index = 0; index < TILE.maxTiles; index += 1) {
    tiles.push({ active: false, letter: '', x: 0, y: 0, speed: 0, wobble: 0, golden: false });
  }
  let spawnTimer = 0.35;

  function isNeeded(tile) {
    const state = round.state;
    return tile.letter === state.word[state.nextIndex];
  }

  function neededCount() {
    let count = 0;
    for (const tile of tiles) if (tile.active && isNeeded(tile)) count += 1;
    return count;
  }

  function activeCount() {
    let count = 0;
    for (const tile of tiles) if (tile.active) count += 1;
    return count;
  }

  /** What the next spawn shows: {letter, golden}. Golden falls only on the needed letter. */
  function chooseSpawn() {
    const state = round.state;
    const random = state.random;
    if (random() < TILE.decoyChance) return { letter: pick(random, LETTERS.split('')), golden: false };
    if (neededCount() < TILE.maxNeededAtOnce && random() < 0.62) {
      return { letter: state.word[state.nextIndex], golden: random() < TILE.goldenChance };
    }
    return { letter: pick(random, state.word.split('')), golden: false };
  }

  function spawn() {
    const state = round.state;
    const random = state.random;
    for (const tile of tiles) {
      if (tile.active) continue;
      const chosen = chooseSpawn();
      tile.active = true;
      tile.letter = chosen.letter;
      tile.golden = chosen.golden;
      tile.x = TILE.size / 2 + 16 + random() * (FIELD.width - TILE.size - 32);
      tile.y = FIELD.skyTop - TILE.size / 2;
      tile.speed = TILE.baseSpeed + TILE.speedPerLevel * (state.level - 1) + random() * TILE.speedJitter;
      tile.wobble = random() * Math.PI * 2;
      return;
    }
  }

  function spawnInterval() {
    return Math.max(TILE.minSpawnInterval, TILE.spawnInterval * TILE.spawnScale ** (round.state.level - 1));
  }

  function clear() {
    for (const tile of tiles) tile.active = false;
    spawnTimer = 0.35;
  }

  /** The lowest active tile showing `letter` (the one closest to the ground), or null. */
  function lowestWithLetter(letter) {
    let best = null;
    for (const tile of tiles) {
      if (tile.active && tile.letter === letter && (best === null || tile.y > best.y)) best = tile;
    }
    return best;
  }

  /** The active tile whose square holds the field point (x, y), lowest first, or null. */
  function tileAt(x, y) {
    let best = null;
    for (const tile of tiles) {
      if (!tile.active) continue;
      const half = TILE.size / 2;
      if (x >= tile.x - half && x <= tile.x + half && y >= tile.y - half && y <= tile.y + half) {
        if (best === null || tile.y > best.y) best = tile;
      }
    }
    return best;
  }

  /** Advance every tile one step; returns the round's EVENT_* flags from any landing. */
  function step(dt) {
    let events = 0;
    spawnTimer -= dt;
    if (spawnTimer <= 0 && activeCount() < TILE.maxTiles) {
      spawn();
      spawnTimer += spawnInterval();
    }
    for (const tile of tiles) {
      if (!tile.active) continue;
      tile.y += tile.speed * dt;
      tile.wobble += dt * 2.2;
      if (tile.y + TILE.size / 2 < FIELD.groundY) continue;
      tile.active = false;
      if (isNeeded(tile)) events |= round.missNeededLetter(tile);
      else round.addEffect('dust', tile.x, FIELD.groundY - 6, '', '#cbb28a');
    }
    return events;
  }

  return { tiles, isNeeded, lowestWithLetter, tileAt, step, clear };
}
