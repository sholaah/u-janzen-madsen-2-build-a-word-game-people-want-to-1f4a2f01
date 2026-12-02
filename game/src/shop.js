// The letter market: in Pasar Kata, letters are merchandise. Every morning the
// stall puts three letters up for sale, one letter of the day is hot (double
// points), and any rack letter can be sold back for half its price. Prices come
// from the letter's point value, so rare letters cost real money.
import { LETTER_VALUES, LETTER_BAG } from './words.js';
import { rollInt, rollPick, shuffle } from './rng.js';

export const HINT_COST = 25;
export const SHOP_SIZE = 3;

/** What one letter costs to buy: its point value times ten rupiah. */
export function buyPrice(letter) {
  return (LETTER_VALUES[letter] ?? 1) * 10;
}

/** What one letter fetches when sold back: half its buy price, rounded down. */
export function sellPrice(letter) {
  return Math.floor(buyPrice(letter) / 2);
}

/** Three letters on sale this morning, drawn from the bag (rare ones included). */
export function drawShopOffers(rng) {
  const bag = [];
  for (const [letter, count] of Object.entries(LETTER_BAG)) {
    for (let i = 0; i < count; i += 1) bag.push(letter);
  }
  const offers = [];
  const shuffled = shuffle(rng, bag);
  for (const letter of shuffled) {
    if (!offers.includes(letter)) offers.push(letter);
    if (offers.length >= SHOP_SIZE) break;
  }
  return offers;
}

/** Today's hot letter: worth double points in every word. */
export function drawHotLetter(rng) {
  const letters = Object.keys(LETTER_VALUES);
  return rollPick(rng, letters);
}

/**
 * The best word the rack can build for a customer (highest points, then
 * longest): the petunjuk (hint) shows this word, and the screenshot autopilot
 * plays it. Returns null when nothing in the category can be built.
 */
export function bestBuildableWord(rack, category, minLength, words, hotLetter) {
  const counts = {};
  for (const tile of rack) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  let best = null;
  let bestScore = -1;
  for (const word of words[category] ?? []) {
    if (word.length < minLength) continue;
    const need = {};
    let ok = true;
    for (const letter of word) {
      need[letter] = (need[letter] ?? 0) + 1;
      if (need[letter] > (counts[letter] ?? 0)) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    let score = 0;
    for (const letter of word) {
      score += (LETTER_VALUES[letter] ?? 1) * (letter === hotLetter ? 2 : 1);
    }
    if (score > bestScore || (score === bestScore && best !== null && word.length > best.length)) {
      best = word;
      bestScore = score;
    }
  }
  return best;
}

/** A random letter from the bag, for refilling the rack. */
export function drawLetter(rng) {
  const bag = [];
  for (const [letter, count] of Object.entries(LETTER_BAG)) {
    for (let i = 0; i < count; i += 1) bag.push(letter);
  }
  return bag[rollInt(rng, bag.length)];
}
