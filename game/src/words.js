// The word lists of Pasar Kata: every word a player may serve, grouped by the
// category a customer asks for. All words are single Indonesian words, A-Z only,
// no repeats inside a category. A served word must be in the customer's category
// and at least as long as the customer asked for.
export const CATEGORIES = [
  { id: 'BUAH', name: 'Buah', blurb: 'Buah tropis dari lapak sebelah' },
  { id: 'MAKANAN', name: 'Makanan', blurb: 'Masakan rumahan khas Indonesia' },
  { id: 'HEWAN', name: 'Hewan', blurb: 'Hewan darat, laut, dan udara' },
  { id: 'KOTA', name: 'Kota', blurb: 'Kota-kota di seluruh Indonesia' },
  { id: 'ALAM', name: 'Alam', blurb: 'Gunung, laut, langit, dan isinya' },
  { id: 'BENDA', name: 'Benda Pasar', blurb: 'Barang dagangan di Pasar Santa' },
];

export const WORDS = {
  BUAH: [
    'MANGGA', 'DURIAN', 'RAMBUTAN', 'MANGGIS', 'PISANG', 'JERUK', 'APEL', 'ANGGUR',
    'PEPAYA', 'NANAS', 'SEMANGKA', 'MELON', 'KELAPA', 'SALAK', 'DUKU', 'SAWO',
    'SIRSAK', 'JAMBU', 'BELIMBING', 'KEDONDONG', 'MATOA', 'KECAPI', 'ALPUKAT',
    'KIWI', 'LEMON', 'CERMAI', 'KURMA', 'DELIMA', 'MARKISA', 'NANGKA', 'CEMPEDAK',
    'SUKUN', 'LONTAR', 'BINJAI', 'GANDARIA', 'KEMANG', 'MUNDU', 'RUKAM', 'ASAM',
  ],
  MAKANAN: [
    'RENDANG', 'SOTO', 'GADO', 'PECEL', 'RAWON', 'BAKSO', 'SATE', 'MIE', 'AYAM',
    'BEBEK', 'IKAN', 'TELUR', 'TEMPE', 'TAHU', 'KETOPRAK', 'LONTONG', 'KETUPAT',
    'ONDE', 'KLEPON', 'SERABI', 'MARTABAK', 'BUBUR', 'GUDEG', 'PEPES', 'LALAPAN',
    'SAMBAL', 'KERUPUK', 'EMPING', 'REMPEYEK', 'NAGASARI', 'WAJIK', 'DODOL',
    'LAPIS', 'BIKA', 'PUTU', 'CILOK', 'SEBLAK', 'SIOMAY', 'BATAGOR', 'COTO',
  ],
  HEWAN: [
    'KUCING', 'ANJING', 'KAMBING', 'SAPI', 'KERBAU', 'KUDA', 'GAJAH', 'HARIMAU',
    'SINGA', 'BERUANG', 'MONYET', 'ORANGUTAN', 'KOMODO', 'BUAYA', 'ULAR', 'KATAK',
    'HIU', 'PAUS', 'DUYUNG', 'ELANG', 'MERPATI', 'BURUNG', 'KUMBANG', 'LEBAH',
    'SEMUT', 'BELALANG', 'CICAK', 'KANCIL', 'RUSA', 'BANTENG', 'BADAK', 'TAPIR',
    'MUSANG', 'LANDAK', 'TUPAI', 'KELELAWAR', 'WALET', 'CENDRAWASIH', 'KASUARI',
    'BEO', 'NURI', 'JALAK', 'ZEBRA',
  ],
  KOTA: [
    'JAKARTA', 'BANDUNG', 'SURABAYA', 'MEDAN', 'MAKASSAR', 'PALEMBANG', 'SEMARANG',
    'YOGYAKARTA', 'DENPASAR', 'BALIKPAPAN', 'MALANG', 'BOGOR', 'DEPOK', 'BEKASI',
    'TANGERANG', 'SOLO', 'PEKANBARU', 'PADANG', 'BANDA', 'MANADO', 'PALU',
    'KENDARI', 'AMBON', 'JAYAPURA', 'SORONG', 'MATARAM', 'KUPANG', 'PONTIANAK',
    'SAMARINDA', 'BANJARMASIN', 'JAMBI', 'BENGKULU', 'LAMPUNG', 'BATAM', 'CIREBON',
    'MAGELANG', 'PURWOKERTO', 'MADIUN', 'KEDIRI', 'BLITAR', 'PASURUAN',
    'BANYUWANGI', 'SUKABUMI', 'CIMAHI',
  ],
  ALAM: [
    'GUNUNG', 'LAUT', 'PANTAI', 'SUNGAI', 'DANAU', 'HUTAN', 'SAWAH', 'LANGIT',
    'AWAN', 'HUJAN', 'ANGIN', 'MATAHARI', 'BULAN', 'BINTANG', 'PELANGI', 'PETIR',
    'KABUT', 'EMBUN', 'BATU', 'PASIR', 'KARANG', 'OMBAK', 'ARUS', 'TELUK',
    'PULAU', 'LEMBAH', 'NGARAI', 'SENJA', 'FAJAR', 'BADAI', 'RIMBA', 'SAVANA',
    'GURUN', 'OASIS', 'RAWA', 'MUARA', 'DELTA', 'CURUG', 'ZAMRUD',
  ],
  BENDA: [
    'KERANJANG', 'TIMBANGAN', 'BASKOM', 'EMBER', 'SAPU', 'TIKAR', 'KAIN', 'BATIK',
    'PAYUNG', 'LAMPU', 'LILIN', 'KOREK', 'PISAU', 'GUNTING', 'PALU', 'PAKU',
    'TALI', 'KARUNG', 'KANTONG', 'DOMPET', 'TAS', 'TOPI', 'SANDAL', 'SEPATU',
    'BAJU', 'CELANA', 'SARUNG', 'SELENDANG', 'GELAS', 'PIRING', 'MANGKOK',
    'SENDOK', 'GARPU', 'WAJAN', 'PANCI', 'KETEL', 'KOMPOR', 'MINYAK', 'GULA',
    'GARAM', 'KOPI', 'TEH', 'BERAS',
  ],
};

/** Every word in the game, with the category it belongs to (for validation). */
export const WORD_TO_CATEGORY = {};
for (const [category, list] of Object.entries(WORDS)) {
  for (const word of list) WORD_TO_CATEGORY[word] = category;
}

/** Point value of one letter, by how rare it is in Indonesian words. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1,
  B: 2, C: 2, D: 2, G: 2, H: 2, K: 2, L: 2, M: 2, N: 2, P: 2, R: 2, S: 2, T: 2,
  F: 4, J: 4, V: 4, W: 3, Y: 3,
  Q: 8, X: 8, Z: 8,
};

/**
 * The letter bag: how many of each tile the stall stocks. Weighted toward the
 * letters Indonesian words use most, so a rack usually spells something.
 */
export const LETTER_BAG = {
  A: 9, B: 4, C: 3, D: 4, E: 6, F: 2, G: 5, H: 3, I: 7, J: 3, K: 5, L: 5, M: 5,
  N: 7, O: 5, P: 4, Q: 1, R: 6, S: 6, T: 6, U: 5, V: 1, W: 2, X: 1, Y: 3, Z: 1,
};

/** How many letters a rack holds. */
export const RACK_SIZE = 9;

/** The category of `word`, or null when it is not a word in this game. */
export function categoryOf(word) {
  return WORD_TO_CATEGORY[word] ?? null;
}

/** Points of one letter, doubled when it is today's hot letter. */
export function letterPoints(letter, hotLetter) {
  const base = LETTER_VALUES[letter] ?? 1;
  return letter === hotLetter ? base * 2 : base;
}

/** Points of a whole word at today's hot letter. */
export function wordPoints(word, hotLetter) {
  let total = 0;
  for (const letter of word) total += letterPoints(letter, hotLetter);
  return total;
}
