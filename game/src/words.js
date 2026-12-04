// SPELLFALL's own word list: common, family-friendly English words written for this game,
// each with its own short riddle clue. The player reads the clue, works out the word, then
// catches its letters in order — the clue is half the game. Grouped by length so later
// levels can reach for longer words. 72 words, 72 clues.

export const WORDS_BY_LENGTH = {
  3: [
    ['cat', 'It purrs, naps in sunbeams and chases string'],
    ['dog', 'It barks, fetches sticks and wags its tail'],
    ['sun', 'It rises in the east and warms the day'],
    ['bee', 'It buzzes from flower to flower making honey'],
    ['egg', 'A hen lays it; it can be boiled or scrambled'],
    ['fox', 'An orange wild animal with a bushy tail'],
    ['jam', 'Sweet crushed fruit you spread on toast'],
    ['key', 'It turns in a lock to open a door'],
    ['map', 'It shows roads and places on folded paper'],
    ['owl', 'A wise night bird that hoots in the dark'],
    ['pig', 'A pink farm animal that rolls in mud'],
    ['web', 'A spider spins it to catch flies'],
  ],
  4: [
    ['bear', 'A huge furry animal that sleeps all winter'],
    ['cake', 'It carries candles on a birthday'],
    ['drum', 'You beat it with sticks to keep a rhythm'],
    ['fish', 'It swims with fins and breathes through gills'],
    ['goat', 'A bearded farm animal that climbs rocks'],
    ['kite', 'It dances on a string high in the wind'],
    ['leaf', 'It grows on a tree and falls in autumn'],
    ['moon', 'It glows in the night sky and changes shape'],
    ['nest', 'A bird builds it from twigs to hold its eggs'],
    ['pond', 'A small still pool where frogs may live'],
    ['star', 'A tiny point of light far away in the night sky'],
    ['wolf', 'A wild dog-like animal that howls in a pack'],
  ],
  5: [
    ['apple', 'A crunchy fruit that grows on orchard trees'],
    ['bread', 'It is baked from flour and sliced for sandwiches'],
    ['cloud', 'A soft white shape drifting across the sky'],
    ['dance', 'You move your body to music this way'],
    ['eagle', 'A mighty bird of prey with a hooked beak'],
    ['flame', 'The bright dancing part of a fire'],
    ['grape', 'A small round fruit that grows in bunches on vines'],
    ['house', 'A building where a family lives'],
    ['lemon', 'A sour yellow fruit that puckers your mouth'],
    ['music', 'Melodies and rhythms you listen to'],
    ['river', 'A long stream of water flowing to the sea'],
    ['tiger', 'A big striped cat of the jungle'],
  ],
  6: [
    ['banana', 'A long yellow fruit you peel before eating'],
    ['bridge', 'It carries a road across a river'],
    ['candle', 'It gives light from a wick and melts as it burns'],
    ['dragon', 'A fire-breathing creature from fairy tales'],
    ['forest', 'A large area thick with trees'],
    ['garden', 'A place where flowers and herbs grow'],
    ['hammer', 'A tool for driving nails into wood'],
    ['island', 'Land with water on every side'],
    ['jungle', 'A hot, dense forest full of vines'],
    ['kitten', 'A baby cat, small and playful'],
    ['ladder', 'You climb its rungs to reach high places'],
    ['meadow', 'A grassy field scattered with wildflowers'],
  ],
  7: [
    ['balloon', 'It fills with air and floats at parties'],
    ['captain', 'The leader in charge of a ship'],
    ['dolphin', 'A clever sea mammal that leaps from waves'],
    ['evening', 'The part of the day when the sun goes down'],
    ['fortune', 'A great pile of luck or riches'],
    ['harvest', 'Gathering ripe crops from the fields'],
    ['lantern', 'A portable lamp carried by its handle'],
    ['morning', 'The early part of the day, just after sunrise'],
    ['penguin', 'A tuxedo bird that swims but cannot fly'],
    ['rainbow', 'An arc of colours after rain and sun together'],
    ['thunder', 'The loud rumble that follows lightning'],
    ['village', 'A small settlement, smaller than a town'],
  ],
  8: [
    ['birthday', 'Your special day, once a year, with cake'],
    ['campfire', 'An outdoor fire for warmth, stories and songs'],
    ['elephant', 'The largest land animal, with a long trunk'],
    ['firework', 'It bursts into coloured sparks in the night sky'],
    ['mountain', 'A giant peak of rock, sometimes capped with snow'],
    ['notebook', 'Pages bound together for writing notes'],
    ['sandwich', 'Two slices of bread with a tasty filling between'],
    ['snowfall', 'Flakes drifting down to cover the ground white'],
    ['sunshine', 'Bright warm light streaming from the sun'],
    ['treasure', 'Gold and jewels hidden or buried long ago'],
    ['umbrella', 'It opens above you to keep the rain off'],
    ['starfish', 'A sea creature shaped like a star, with five arms'],
  ],
};

/** Every {word, clue} entry of the given lengths, in list order (the picker uses the rng). */
export function wordsOfLengths(minLength, maxLength) {
  const entries = [];
  for (let length = minLength; length <= maxLength; length += 1) {
    const group = WORDS_BY_LENGTH[length];
    if (group) for (const [word, clue] of group) entries.push({ word, clue });
  }
  return entries;
}
