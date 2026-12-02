// The regulars of Pasar Santa: six named customers who keep coming back to the
// word stall. Each has a favourite category (they pay a tip for it), a patience
// (how many wrong words they tolerate), and a voice line. Days introduce them
// one or two at a time, so the stall feels lived in by the end of the week.
export const REGULARS = [
  {
    id: 'marni',
    name: 'Bu Marni',
    role: 'Penjual jamu',
    favourite: 'BUAH',
    patience: 4,
    tip: 0.25,
    colour: '#b3541e',
    initials: 'BM',
    quote: 'Manis-manis ya, Nak. Yang segar!',
    intro: 'Bu Marni mampir sepulang jualan jamu.',
  },
  {
    id: 'slamet',
    name: 'Pakde Slamet',
    role: 'Tukang becak',
    favourite: 'KOTA',
    patience: 3,
    tip: 0.2,
    colour: '#2e6f4e',
    initials: 'PS',
    quote: 'Saya tunggu di becak, jangan lama-lama.',
    intro: 'Pakde Slamet parkir becaknya di depan los.',
  },
  {
    id: 'sari',
    name: 'Sari',
    role: 'Mahasiswi',
    favourite: 'HEWAN',
    patience: 3,
    tip: 0.2,
    colour: '#7a4a9e',
    initials: 'SR',
    quote: 'Buat tugas kuliah nih, yang seru dong!',
    intro: 'Sari datang sambil bawa buku catatan.',
  },
  {
    id: 'ojak',
    name: 'Bang Ojak',
    role: 'Ojek online',
    favourite: 'MAKANAN',
    patience: 2,
    tip: 0.3,
    colour: '#c0392b',
    initials: 'BO',
    quote: 'Cepetan ya! Orderan numpuk, Bos!',
    intro: 'Bang Ojak berhenti sebentar di antara orderan.',
  },
  {
    id: 'rini',
    name: 'Mbak Rini',
    role: 'Penjual bunga',
    favourite: 'ALAM',
    patience: 4,
    tip: 0.25,
    colour: '#c2187a',
    initials: 'MR',
    quote: 'Yang wangi-wangi, yang bikin adem.',
    intro: 'Mbak Rini datang membawa seikat melati.',
  },
  {
    id: 'dimas',
    name: 'Kak Dimas',
    role: 'Kolektor komik',
    favourite: 'BENDA',
    patience: 3,
    tip: 0.2,
    colour: '#1f5fa8',
    initials: 'KD',
    quote: 'Yang langka dong! Yang nggak pasaran.',
    intro: 'Kak Dimas mampir habis berburu komik bekas.',
  },
];

/**
 * Which regulars may visit on `day` (1-7): two on day one, then one more each
 * day until all six are regulars by day five.
 */
export function regularsForDay(day) {
  const count = Math.min(2 + (day - 1), REGULARS.length);
  return REGULARS.slice(0, count);
}

/** Look a regular up by id. */
export function regularById(id) {
  return REGULARS.find((r) => r.id === id) ?? REGULARS[0];
}
