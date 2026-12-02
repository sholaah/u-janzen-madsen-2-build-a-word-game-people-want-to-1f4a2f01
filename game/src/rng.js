// Seeded random numbers for Pasar Kata: one small generator (mulberry32) plus the
// letter bag it draws from, so the same seed always deals the same rack and the same
// customers. Nothing here touches the network or the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh integer in [0, n) from `rng`. */
export function rollInt(rng, n) {
  return Math.floor(rng() * n);
}

/** Pick one element of `items` with `rng`. */
export function rollPick(rng, items) {
  return items[rollInt(rng, items.length)];
}

/** A new array with `items` shuffled by `rng` (Fisher-Yates, in place on a copy). */
export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rollInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
