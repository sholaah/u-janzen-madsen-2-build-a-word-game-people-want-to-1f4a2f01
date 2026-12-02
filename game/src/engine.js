// The rules of Pasar Kata: days, customers, serving words, the letter market,
// and the rupiah that ties it together. Every random draw goes through the
// state's seeded generator, so one seed always plays the same week.
import { mulberry32, rollInt, rollPick, shuffle } from './rng.js';
import {
  CATEGORIES, WORDS, RACK_SIZE, categoryOf, wordPoints, LETTER_VALUES,
} from './words.js';
import { regularsForDay } from './customers.js';
import { freshStats, checkFeats } from './feats.js';
import { buyPrice, sellPrice, drawShopOffers, drawHotLetter, bestBuildableWord, drawLetter, HINT_COST } from './shop.js';

export const DAYS = 7;
export const CUSTOMERS_PER_DAY = 5;
export const DAY_TARGETS = [400, 500, 600, 700, 800, 900, 1000];
export const RUPIAH_PER_POINT = 10;
export const START_STARS = 3;
export const MAX_STARS = 5;

/** Rank titles for the final screen, by total rupiah over the week. */
export function rankTitle(totalRupiah) {
  if (totalRupiah >= 8000) return 'Legenda Pasar Santa';
  if (totalRupiah >= 5000) return 'Raja Pasar Kata';
  if (totalRupiah >= 3000) return 'Juragan Kios';
  if (totalRupiah >= 1500) return 'Pedagang Tetap';
  return 'Pedagang Keliling';
}

/** A fresh run, on the title screen, waiting for the player to start. */
export function newGame(seed) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    screen: 'title',
    day: 1,
    rupiah: 0,
    totalRupiah: 0,
    stars: START_STARS,
    rack: [],
    tray: [],
    nextTileId: 1,
    customer: null,
    queue: [],
    customersLeft: 0,
    servedToday: 0,
    mistakesToday: 0,
    streak: 0,
    shopOffers: [],
    hotLetter: 'A',
    hintWord: null,
    hintSpent: false,
    sellMode: false,
    log: [],
    lastServe: null,
    daySummary: null,
    stats: freshStats(),
    unlocked: new Set(),
    newFeats: [],
  };
  say(state, 'Selamat datang di Pasar Santa. Tekan MULAI BERDAGANG.', 'info');
  return state;
}

/** One line in the stall's log (newest first, kept short). */
export function say(state, text, kind = 'info') {
  state.log.unshift({ text, kind });
  if (state.log.length > 4) state.log.length = 4;
}

/** Draw a tile object for a letter. */
function makeTile(state, letter) {
  return { id: state.nextTileId, letter, value: LETTER_VALUES[letter] ?? 1 };
}

/** Fill the rack up to RACK_SIZE from the bag. */
function refillRack(state) {
  while (state.rack.length < RACK_SIZE) {
    state.rack.push(makeTile(state, drawLetter(state.rng)));
    state.nextTileId += 1;
  }
}

/** Today's queue of customers: the day's regulars, shuffled, topped up. */
function buildQueue(state) {
  const pool = regularsForDay(state.day);
  const queue = shuffle(state.rng, pool);
  while (queue.length < CUSTOMERS_PER_DAY) {
    queue.push(rollPick(state.rng, pool));
  }
  return queue.slice(0, CUSTOMERS_PER_DAY);
}

/**
 * Stock the rack so the customer can actually be served: pick a word from the
 * category (no longer than the rack) and swap its missing letters in for spare
 * tiles. The stall always stocks something its customer might want — a rack
 * with no answer would not be a game, it would be a dead end.
 */
function ensureBuildable(state, category, minLength) {
  const candidates = shuffle(
    state.rng,
    (WORDS[category] ?? []).filter((w) => w.length >= minLength && w.length <= RACK_SIZE),
  );
  const counts = {};
  for (const tile of state.rack) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  for (const word of candidates.slice(0, 20)) {
    const need = {};
    for (const letter of word) need[letter] = (need[letter] ?? 0) + 1;
    const missing = [];
    for (const [letter, n] of Object.entries(need)) {
      for (let i = (counts[letter] ?? 0); i < n; i += 1) missing.push(letter);
    }
    if (missing.length > 4) continue;
    // Swap out only spare tiles: keep every tile the word needs, drop the
    // rest, then add exactly the letters the word is missing.
    const kept = {};
    const spare = [];
    for (const tile of state.rack) {
      if ((kept[tile.letter] ?? 0) < (need[tile.letter] ?? 0)) {
        kept[tile.letter] = (kept[tile.letter] ?? 0) + 1;
      } else {
        spare.push(tile);
      }
    }
    for (let i = 0; i < missing.length; i += 1) {
      const tile = spare[i];
      state.rack.splice(state.rack.indexOf(tile), 1);
    }
    for (const letter of missing) {
      state.rack.push(makeTile(state, letter));
      state.nextTileId += 1;
    }
    return word;
  }
  return null;
}

/** Pick a request the current rack can answer (it is stocked to be answered). */
function pickRequest(state, regular) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const category = attempt < 3 && state.rng() < 0.6
      ? regular.favourite
      : rollPick(state.rng, CATEGORIES).id;
    const minLength = 4 + rollInt(state.rng, 3);
    if (ensureBuildable(state, category, minLength)) return { category, minLength };
  }
  ensureBuildable(state, regular.favourite, 4);
  return { category: regular.favourite, minLength: 4 };
}

/** Bring the next customer in the queue to the stall (or end the day). */
export function nextCustomer(state) {
  state.tray = [];
  state.hintWord = null;
  state.hintSpent = false;
  state.sellMode = false;
  if (state.queue.length === 0) {
    endDay(state);
    return;
  }
  const regular = state.queue.shift();
  const { category, minLength } = pickRequest(state, regular);
  state.customer = {
    regular,
    category,
    minLength,
    patience: regular.patience,
    tries: 0,
    categoryName: CATEGORIES.find((c) => c.id === category).name,
  };
  state.customersLeft = state.queue.length;
  say(state, `${regular.intro} “${regular.quote}”`, 'info');
}

/** Start the day: hot letter, shop, fresh rack, five customers. */
export function startDay(state) {
  state.hotLetter = drawHotLetter(state.rng);
  state.shopOffers = drawShopOffers(state.rng);
  state.rack = [];
  refillRack(state);
  state.servedToday = 0;
  state.mistakesToday = 0;
  state.queue = buildQueue(state);
  state.screen = 'play';
  say(state, `Hari ${state.day}: huruf panas hari ini ${state.hotLetter} (poin ganda)!`, 'good');
  nextCustomer(state);
}

/** Begin the week from the title screen. */
export function startGame(state) {
  state.day = 1;
  state.rupiah = 0;
  state.totalRupiah = 0;
  state.stars = START_STARS;
  state.streak = 0;
  state.stats = freshStats();
  state.unlocked = new Set();
  state.newFeats = [];
  startDay(state);
}

/** The word currently sitting in the tray, as a string. */
export function trayWord(state) {
  return state.tray.map((tile) => tile.letter).join('');
}

/** Move a rack tile into the tray. */
export function addToTray(state, tileId) {
  const index = state.rack.findIndex((t) => t.id === tileId);
  if (index === -1) return;
  const [tile] = state.rack.splice(index, 1);
  state.tray.push(tile);
}

/** Move a tray tile back to the rack. */
export function removeFromTray(state, tileId) {
  const index = state.tray.findIndex((t) => t.id === tileId);
  if (index === -1) return;
  const [tile] = state.tray.splice(index, 1);
  state.rack.push(tile);
}

/** Empty the tray back onto the rack. */
export function clearTray(state) {
  while (state.tray.length > 0) {
    const tile = state.tray.pop();
    state.rack.push(tile);
  }
}

/** Shuffle the rack's order (free; sometimes a word jumps out). */
export function shuffleRack(state) {
  state.rack = shuffle(state.rng, state.rack);
}

/** Unlock any feats the run just earned, and toast them. */
function awardFeats(state) {
  const newly = checkFeats(state.stats, state.unlocked);
  for (const feat of newly) {
    state.newFeats.push(feat);
    say(state, `Pencapaian: ${feat.name} — ${feat.text}`, 'feat');
  }
  return newly;
}

/** Serve the word in the tray to the current customer. */
export function submitWord(state) {
  const word = trayWord(state);
  const customer = state.customer;
  if (!customer || word.length === 0) return;
  const fail = (reason) => {
    customer.tries += 1;
    customer.patience -= 1;
    state.mistakesToday += 1;
    state.streak = 0;
    state.lastServe = { word, ok: false, reason };
    clearTray(state);
    if (customer.patience <= 0) {
      state.stars = Math.max(0, state.stars - 1);
      say(state, `${customer.regular.name} pergi dengan kesal. Bintang turun!`, 'bad');
      nextCustomer(state);
    } else {
      say(state, `${reason} Sisa sabar: ${customer.patience}.`, 'bad');
    }
  };

  if (word.length < customer.minLength) {
    fail(`“${word}” terlalu pendek — ${customer.regular.name} minta minimal ${customer.minLength} huruf.`);
    return;
  }
  const found = categoryOf(word);
  if (!found) {
    fail(`“${word}” bukan kata yang dikenal di pasar ini.`);
    return;
  }
  if (found !== customer.category) {
    const want = CATEGORIES.find((c) => c.id === customer.category).name;
    const got = CATEGORIES.find((c) => c.id === found).name;
    fail(`“${word}” itu ${got}, bukan ${want}.`);
    return;
  }

  // Served: base points, long-word bonus (3 per letter past the minimum),
  // streak bonus, favourite tip.
  const base = wordPoints(word, state.hotLetter);
  const longBonus = Math.max(0, word.length - customer.minLength) * 3;
  const subtotal = base + longBonus;
  const streakBonus = state.streak >= 1 ? Math.round(subtotal * 0.25) : 0;
  const tip = customer.tries === 0 && customer.category === customer.regular.favourite
    ? Math.round(subtotal * customer.regular.tip)
    : 0;
  const points = subtotal + streakBonus + tip;
  const earned = points * RUPIAH_PER_POINT;

  state.rupiah += earned;
  state.totalRupiah += earned;
  state.servedToday += 1;
  state.streak += 1;
  state.stats.served += 1;
  state.stats.totalRupiah = state.totalRupiah;
  state.stats.bestStreak = Math.max(state.stats.bestStreak, state.streak);
  state.stats.longestWord = Math.max(state.stats.longestWord, word.length);
  if (word.includes(state.hotLetter)) state.stats.hotLetterUses += 1;
  if ([...word].some((l) => (LETTER_VALUES[l] ?? 1) >= 4)) state.stats.rareLetterWords += 1;
  state.stats.regularsServed.add(customer.regular.id);
  if (state.hintWord === word) state.stats.hintServes += 1;

  const parts = [`${word}: ${base} poin`];
  if (longBonus > 0) parts.push(`kata panjang +${longBonus}`);
  if (streakBonus > 0) parts.push(`borong +${streakBonus}`);
  if (tip > 0) parts.push(`tip favorit +${tip}`);
  state.lastServe = { word, ok: true, points, earned, parts };
  say(state, `${customer.regular.name} senang! ${parts.join(' · ')} = Rp${earned}.`, 'good');

  // Used tiles are gone; fresh letters arrive from the bag.
  state.tray = [];
  refillRack(state);
  awardFeats(state);
  nextCustomer(state);
}

/** Buy a letter from the shop into the rack (rupiah pays for it). */
export function buyLetter(state, letter) {
  const price = buyPrice(letter);
  if (!state.shopOffers.includes(letter)) return;
  if (state.rupiah < price) {
    say(state, `Uang kurang: ${letter} harganya Rp${price}.`, 'bad');
    return;
  }
  if (state.rack.length >= 12) {
    say(state, 'Rak penuh — jual dulu satu huruf.', 'bad');
    return;
  }
  state.rupiah -= price;
  state.stats.bought += 1;
  state.rack.push(makeTile(state, letter));
  state.nextTileId += 1;
  state.shopOffers = state.shopOffers.filter((l) => l !== letter);
  state.shopOffers.push(drawLetter(state.rng));
  say(state, `Beli ${letter} seharga Rp${price}.`, 'good');
  awardFeats(state);
}

/** Sell a rack tile back to the market for half its buy price. */
export function sellLetter(state, tileId) {
  if (state.rack.length <= 5) {
    say(state, 'Rak tinggal sedikit — simpan hurufmu.', 'bad');
    return;
  }
  const index = state.rack.findIndex((t) => t.id === tileId);
  if (index === -1) return;
  const [tile] = state.rack.splice(index, 1);
  const price = sellPrice(tile.letter);
  state.rupiah += price;
  state.stats.sold += 1;
  say(state, `Jual ${tile.letter} seharga Rp${price}.`, 'good');
  awardFeats(state);
}

/** Pay for a hint: the best word the rack can build for this customer. */
export function useHint(state) {
  const customer = state.customer;
  if (!customer) return;
  if (state.rupiah < HINT_COST) {
    say(state, `Petunjuk Rp${HINT_COST} — uang kurang.`, 'bad');
    return;
  }
  const word = bestBuildableWord(state.rack, customer.category, customer.minLength, WORDS, state.hotLetter);
  if (!word) {
    say(state, 'Tidak ada kata yang bisa dibuat dari rak ini — beli huruf dulu.', 'bad');
    return;
  }
  state.rupiah -= HINT_COST;
  state.hintWord = word;
  state.hintSpent = true;
  say(state, `Petunjuk (Rp${HINT_COST}): coba “${word}” — ${wordPoints(word, state.hotLetter)} poin.`, 'good');
}

/** Wrap up the day and show the summary screen. */
export function endDay(state) {
  const target = DAY_TARGETS[state.day - 1];
  const reached = state.rupiah >= target;
  state.stats.bestDayRupiah = Math.max(state.stats.bestDayRupiah, state.rupiah);
  if (state.mistakesToday === 0) state.stats.cleanDays += 1;
  if (reached) {
    state.stats.daysCleared += 1;
    if (state.stars < MAX_STARS) state.stars += 1;
  }
  state.stats.bestStars = Math.max(state.stats.bestStars, state.stars);
  state.daySummary = {
    day: state.day,
    earned: state.rupiah,
    target,
    reached,
    served: state.servedToday,
    mistakes: state.mistakesToday,
    stars: state.stars,
  };
  state.rupiah = 0;
  state.screen = 'dayend';
  say(state, reached
    ? `Hari ${state.day} lunas! Target Rp${target} tercapai.`
    : `Hari ${state.day} selesai — target Rp${target} belum tercapai.`, reached ? 'good' : 'bad');
  awardFeats(state);
}

/** Move on: next day, or the final screen after day seven. */
export function nextDay(state) {
  state.day += 1;
  if (state.day > DAYS) {
    state.stats.day = state.day;
    state.screen = 'end';
    awardFeats(state);
    return;
  }
  state.stats.day = state.day;
  startDay(state);
}

/** Back to the title screen for a fresh week. */
export function backToTitle(state) {
  const fresh = newGame(state.seed);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
}
