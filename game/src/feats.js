// Feats (pencapaian) of Pasar Kata: 18 named goals that reward playing well,
// playing boldly, and playing like a trader. The engine hands each feat a
// snapshot of the run's stats; a feat fires once, the moment its test passes,
// and the game toasts it on screen.
export const FEATS = [
  {
    id: 'first-serve',
    name: 'Pelanggan Pertama',
    text: 'Layani pelanggan pertamamu.',
    test: (s) => s.served >= 1,
  },
  {
    id: 'day-one-clear',
    name: 'Hari Pertama Lunas',
    text: 'Capai target rupiah hari pertama.',
    test: (s) => s.daysCleared >= 1,
  },
  {
    id: 'streak-two',
    name: 'Borong Dua',
    text: 'Layani 2 pelanggan berturut-turut tanpa salah.',
    test: (s) => s.bestStreak >= 2,
  },
  {
    id: 'streak-five',
    name: 'Borong Lima',
    text: 'Layani 5 pelanggan berturut-turut tanpa salah.',
    test: (s) => s.bestStreak >= 5,
  },
  {
    id: 'long-word',
    name: 'Kata Panjang',
    text: 'Layani satu kata sepanjang 8 huruf.',
    test: (s) => s.longestWord >= 8,
  },
  {
    id: 'giant-word',
    name: 'Kata Raksasa',
    text: 'Layani satu kata sepanjang 10 huruf.',
    test: (s) => s.longestWord >= 10,
  },
  {
    id: 'hot-letter',
    name: 'Huruf Panas',
    text: 'Pakai huruf panas hari itu di sebuah kata.',
    test: (s) => s.hotLetterUses >= 1,
  },
  {
    id: 'hot-five',
    name: 'Lima Kali Panas',
    text: 'Pakai huruf panas di 5 kata.',
    test: (s) => s.hotLetterUses >= 5,
  },
  {
    id: 'rich-day',
    name: 'Juragan Kecil',
    text: 'Raih Rp1.000 dalam satu hari.',
    test: (s) => s.bestDayRupiah >= 1000,
  },
  {
    id: 'rich-total',
    name: 'Jutawan Pasar',
    text: 'Kumpulkan Rp4.000 selama seminggu.',
    test: (s) => s.totalRupiah >= 4000,
  },
  {
    id: 'clean-day',
    name: 'Tanpa Salah',
    text: 'Selesaikan satu hari tanpa satu pun kata salah.',
    test: (s) => s.cleanDays >= 1,
  },
  {
    id: 'buyer',
    name: 'Tukang Tawar',
    text: 'Beli 5 huruf dari pasar.',
    test: (s) => s.bought >= 5,
  },
  {
    id: 'seller',
    name: 'Pedagang Ulung',
    text: 'Jual 5 huruf kembali ke pasar.',
    test: (s) => s.sold >= 5,
  },
  {
    id: 'hint-smart',
    name: 'Petunjuk Pintar',
    text: 'Pakai petunjuk, lalu layani kata itu.',
    test: (s) => s.hintServes >= 1,
  },
  {
    id: 'all-regulars',
    name: 'Semua Pelanggan',
    text: 'Layani keenam pelanggan tetap.',
    test: (s) => s.regularsServed.size >= 6,
  },
  {
    id: 'week-done',
    name: 'Tujuh Hari',
    text: 'Selesaikan 7 hari berdagang.',
    test: (s) => s.day > 7,
  },
  {
    id: 'five-stars',
    name: 'Bintang Lima',
    text: 'Akhiri satu hari dengan 5 bintang.',
    test: (s) => s.bestStars >= 5,
  },
  {
    id: 'rare-letter',
    name: 'Kata Langka',
    text: 'Layani kata dengan huruf bernilai 4 atau lebih.',
    test: (s) => s.rareLetterWords >= 1,
  },
];

/** A fresh stats object: every number the feats read. */
export function freshStats() {
  return {
    served: 0,
    bestStreak: 0,
    longestWord: 0,
    hotLetterUses: 0,
    bestDayRupiah: 0,
    totalRupiah: 0,
    cleanDays: 0,
    bought: 0,
    sold: 0,
    hintServes: 0,
    regularsServed: new Set(),
    day: 1,
    daysCleared: 0,
    bestStars: 0,
    rareLetterWords: 0,
  };
}

/**
 * Check every feat against `stats`, unlock the ones that newly pass, and
 * return the feats unlocked by this call (in definition order).
 */
export function checkFeats(stats, unlocked) {
  const newly = [];
  for (const feat of FEATS) {
    if (unlocked.has(feat.id)) continue;
    let passed = false;
    try {
      passed = feat.test(stats);
    } catch {
      passed = false;
    }
    if (passed) {
      unlocked.add(feat.id);
      newly.push(feat);
    }
  }
  return newly;
}
