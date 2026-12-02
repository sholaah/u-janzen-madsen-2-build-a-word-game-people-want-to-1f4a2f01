// Screenshot scenes behind ?shot=start|play|dayend|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, steered by a simple
// autopilot that serves the best word the rack can build, buys a letter when
// stuck, and lets a customer walk away when nothing can be built — so every
// frame is what a short game really looks like, and the same seed always gives
// the same frame.
import { WORDS } from './words.js';
import { startGame, addToTray, submitWord, nextDay, buyLetter } from './engine.js';
import { bestBuildableWord } from './shop.js';

/** Serve the current customer with the best word available, or burn them. */
function serveBest(state) {
  const customer = state.customer;
  if (!customer) return false;
  const word = bestBuildableWord(state.rack, customer.category, customer.minLength, WORDS, state.hotLetter);
  if (word) {
    for (const letter of word) {
      const tile = state.rack.find((t) => t.letter === letter);
      if (!tile) return false;
      addToTray(state, tile.id);
    }
    submitWord(state);
    return true;
  }
  return false;
}

/** One autopilot turn: serve if possible, else buy a useful letter, else fail out. */
function autopilotTurn(state) {
  const before = state.customer;
  if (serveBest(state)) return;
  // Stuck: buy the cheapest shop letter that appears in some word of the category.
  const customer = state.customer;
  if (!customer) return;
  const wanted = new Set();
  for (const word of WORDS[customer.category] ?? []) {
    if (word.length >= customer.minLength) for (const letter of word) wanted.add(letter);
  }
  const offer = state.shopOffers.find((letter) => wanted.has(letter));
  if (offer && state.rupiah >= 10) {
    buyLetter(state, offer);
    if (serveBest(state)) return;
  }
  // Still stuck: three wrong words and the customer walks away.
  for (let i = 0; i < 3 && state.customer === before; i += 1) {
    const tile = state.rack[0];
    if (!tile) break;
    addToTray(state, tile.id);
    submitWord(state);
  }
}

/** Play forward until the screen is no longer 'play' (a day or the week ends). */
function playUntilNotPlaying(state, maxTurns = 400) {
  for (let i = 0; i < maxTurns && state.screen === 'play'; i += 1) autopilotTurn(state);
}

/**
 * Set `state` to the named scene (start, play, dayend or end; any other name is
 * start) and return the seed the scene used.
 */
export function stageShot(state, name) {
  if (name === 'play' || name === 'dayend' || name === 'end') startGame(state);
  if (name === 'play') {
    autopilotTurn(state);
    // Leave a half-built word in the tray for the next customer, so the frame
    // shows the tray, the rack, the market, and the feedback of a served word.
    const customer = state.customer;
    if (customer) {
      const word = bestBuildableWord(state.rack, customer.category, customer.minLength, WORDS, state.hotLetter);
      if (word) {
        for (const letter of word.slice(0, 3)) {
          const tile = state.rack.find((t) => t.letter === letter);
          if (tile) addToTray(state, tile.id);
        }
      }
    }
    return;
  }
  if (name === 'dayend') {
    playUntilNotPlaying(state);
    return;
  }
  if (name === 'end') {
    while (state.screen !== 'end') {
      playUntilNotPlaying(state);
      if (state.screen === 'dayend') nextDay(state);
      else break;
    }
  }
}
