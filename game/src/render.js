// The stall's front: every screen of Pasar Kata as plain DOM, rebuilt from the
// state on each change. No canvas, no images: letters, customers and the market
// are all readable text and buttons, so the screenshots carry the game itself.
import { FEATS } from './feats.js';
import { DAY_TARGETS, DAYS, CUSTOMERS_PER_DAY, rankTitle } from './engine.js';
import { buyPrice, HINT_COST } from './shop.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function stars(n) {
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
}

function rupiah(n) {
  return `Rp${n.toLocaleString('en-US')}`;
}

function tileHtml(tile, hotLetter, inTray) {
  const hot = tile.letter === hotLetter ? ' hot' : '';
  const where = inTray ? 'tray' : 'rack';
  return `<button class="tile${hot}" data-action="tile" data-where="${where}" data-id="${tile.id}" title="${tile.letter} — ${tile.value} poin${hot ? ' (huruf panas: ganda)' : ''}">${tile.letter}<span class="val">${tile.value}</span></button>`;
}

function logHtml(state) {
  return state.log.map((entry) => `<div class="logline ${entry.kind}">${esc(entry.text)}</div>`).join('');
}

function titleScreen(state) {
  const best = Number(window.localStorage?.getItem('pasar-kata-best') ?? 0) || 0;
  return `
  <section class="screen title">
    <div class="masthead">
      <div class="kicker">WARUNG KATA &middot; PASAR SANTA, JAKARTA</div>
      <h1>PASAR<br>KATA</h1>
      <p class="tagline">Di pasar ini, <b>huruf adalah dagangan</b>. Layani pelanggan, tawar huruf, jadi Juragan Kata.</p>
    </div>
    <div class="howto">
      <h2>CARA BERMAIN</h2>
      <ol>
        <li><b>Pelanggan memesan</b> satu kategori kata &mdash; mis. <span class="chip">Buah</span> minimal <b>5 huruf</b>.</li>
        <li><b>Susun kata</b> dari rak hurufmu: klik ubin atau ketik hurufnya, lalu tekan <b>KIRIM</b>. Kata harus ada di kamus pasar dan sesuai kategori.</li>
        <li><b>Huruf itu dagangan:</b> huruf langka bernilai besar. <b>BELI</b> huruf di pasar, <b>JUAL</b> yang tak terpakai, dan manfaatkan <b>huruf panas</b> hari itu (poin ganda).</li>
        <li><b>Pelanggan sabar terbatas</b> &mdash; tiga kata salah dan dia pergi dengan kesal. Layani 5 pelanggan sehari, capai target rupiah, 7 hari berturut-turut.</li>
        <li><b>Borong</b> (layani beruntun tanpa salah) memberi bonus, dan pelanggan memberi <b>tip</b> kalau kata pertamamu dari kategori favoritnya.</li>
      </ol>
      <div class="controls"><b>Kontrol:</b> klik ubin / ketik huruf &middot; <b>Enter</b> kirim &middot; <b>Backspace</b> hapus &middot; <b>Esc</b> kosongkan rak kata</div>
      <div class="twist">TWIST: ini bukan tebak kata &mdash; <b>kamulah yang memilih kata terbaik dari daganganmu</b>, lalu menawar huruf seperti pedagang pasar.</div>
    </div>
    <button class="big" data-action="start">MULAI BERDAGANG &rsaquo;</button>
    <div class="meta">7 hari &middot; 6 pelanggan tetap &middot; 6 kategori &middot; 240+ kata &middot; 18 pencapaian${best > 0 ? ` &middot; Rekor: ${rupiah(best)}` : ''}</div>
  </section>`;
}

function customerCard(state) {
  const c = state.customer;
  if (!c) return '<div class="customer empty">Pasar tutup.</div>';
  const r = c.regular;
  return `
  <div class="customer">
    <div class="avatar" style="background:${r.colour}">${r.initials}</div>
    <div class="who"><b>${esc(r.name)}</b><span>${esc(r.role)}</span></div>
    <div class="quote">&ldquo;${esc(r.quote)}&rdquo;</div>
    <div class="request">
      <div class="req-label">PESANAN</div>
      <div class="req-cat">${esc(c.categoryName)}</div>
      <div class="req-len">minimal <b>${c.minLength} huruf</b></div>
      ${c.category === r.favourite ? '<div class="fav">Kategori favorit &mdash; tip besar!</div>' : ''}
    </div>
    <div class="patience">Sabar: ${'♥'.repeat(c.patience)}${'♡'.repeat(Math.max(0, r.patience - c.patience))}</div>
    <div class="queue">${state.customersLeft} pelanggan lagi antre hari ini</div>
  </div>`;
}

function marketPanel(state) {
  const offers = state.shopOffers.map((letter) => `
    <button class="offer" data-action="buy" data-letter="${letter}" title="Beli ${letter} seharga ${rupiah(buyPrice(letter))}">
      <span class="oletter">${letter}</span><span class="oprice">${rupiah(buyPrice(letter))}</span>
    </button>`).join('');
  const featsDone = state.unlocked.size;
  return `
  <div class="market">
    <h3>PASAR HARI INI</h3>
    <div class="hot">Huruf panas: <b>${state.hotLetter}</b> &mdash; poin ganda!</div>
    <div class="shop-label">Beli huruf:</div>
    <div class="offers">${offers}</div>
    <div class="hint-row"><button data-action="hint">Petunjuk ${rupiah(HINT_COST)}</button>
    <button data-action="sell-toggle" class="${state.sellMode ? 'on' : ''}">${state.sellMode ? 'Batal jual' : 'Jual huruf'}</button></div>
    ${state.sellMode ? `<div class="sell-note">Klik ubin di rak untuk menjualnya (${'setengah harga'}).</div>` : ''}
    <div class="feats-mini">Pencapaian: <b>${featsDone} / ${FEATS.length}</b></div>
  </div>`;
}

function feedbackHtml(state) {
  const s = state.lastServe;
  if (!s) return '<div class="feedback idle">Susun kata pertamamu dari rak di bawah.</div>';
  if (!s.ok) return `<div class="feedback bad">${esc(s.reason)}</div>`;
  return `<div class="feedback good"><b>${esc(s.word)}</b> laku! ${esc(s.parts.join(' · '))} &mdash; <b>${rupiah(s.earned)}</b></div>`;
}

function playScreen(state) {
  const target = DAY_TARGETS[state.day - 1];
  const pct = Math.min(100, Math.round((state.rupiah / target) * 100));
  const tray = state.tray.map((t) => tileHtml(t, state.hotLetter, true)).join('');
  const rack = state.rack.map((t) => tileHtml(t, state.hotLetter, false)).join('');
  return `
  <section class="screen play">
    <header class="topbar">
      <div class="brand">PASAR KATA <span>Pasar Santa</span></div>
      <div class="day">Hari ${state.day}/${DAYS}</div>
      <div class="target">Target hari ini: <b>${rupiah(target)}</b>
        <div class="bar"><div class="fill" style="width:${pct}%"></div></div>
      </div>
      <div class="money">${rupiah(state.rupiah)}</div>
      <div class="stars" title="Reputasi">${stars(state.stars)}</div>
    </header>
    <div class="grid">
      <div class="col left">${customerCard(state)}</div>
      <div class="col mid">
        <div class="tray-label">KATA YANG KAMU SUSUN ${state.hintWord ? `&mdash; petunjuk: <b>${esc(state.hintWord)}</b>` : ''}</div>
        <div class="tray">${tray || '<span class="tray-empty">klik ubin atau ketik huruf&hellip;</span>'}</div>
        <div class="rack">${rack}</div>
        <div class="actions">
          <button class="primary" data-action="submit">KIRIM &crarr;</button>
          <button data-action="clear">Hapus</button>
          <button data-action="shuffle">Acak rak</button>
        </div>
        ${feedbackHtml(state)}
        <div class="log">${logHtml(state)}</div>
      </div>
      <div class="col right">${marketPanel(state)}</div>
    </div>
    <footer class="hint">Ketik huruf untuk menyusun &middot; Enter kirim &middot; Backspace hapus &middot; huruf bernilai: A E I O U = 1, huruf umum = 2, F J V = 4, Q X Z = 8</footer>
  </section>`;
}

function dayEndScreen(state) {
  const s = state.daySummary;
  const newly = state.newFeats.splice(0, state.newFeats.length);
  return `
  <section class="screen dayend">
    <h2>Hari ${s.day} selesai!</h2>
    <div class="summary ${s.reached ? 'good' : 'bad'}">${s.reached ? 'Target tercapai!' : 'Target belum tercapai.'}</div>
    <div class="numbers">
      <div><span>${rupiah(s.earned)}</span><label>rupiah hari ini</label></div>
      <div><span>${rupiah(s.target)}</span><label>target</label></div>
      <div><span>${s.served} / ${CUSTOMERS_PER_DAY}</span><label>pelanggan dilayani</label></div>
      <div><span>${s.mistakes}</span><label>kata salah</label></div>
      <div><span>${stars(s.stars)}</span><label>reputasi</label></div>
    </div>
    ${newly.length > 0 ? `<div class="feats-new"><h3>Pencapaian baru</h3>${newly.map((f) => `<div class="feat">🏅 <b>${esc(f.name)}</b> &mdash; ${esc(f.text)}</div>`).join('')}</div>` : ''}
    <button class="big" data-action="next-day">${state.day >= DAYS ? 'Lihat hasil seminggu &rsaquo;' : `Mulai hari ${state.day + 1} &rsaquo;`}</button>
  </section>`;
}

function endScreen(state) {
  const total = state.totalRupiah;
  try {
    const prev = Number(window.localStorage?.getItem('pasar-kata-best') ?? 0) || 0;
    if (total > prev) window.localStorage?.setItem('pasar-kata-best', String(total));
  } catch { /* storage unavailable: ignore */ }
  const unlocked = FEATS.map((f) => ({ ...f, got: state.unlocked.has(f.id) }));
  return `
  <section class="screen end">
    <div class="kicker">PASAR SANTA &middot; 7 HARI BERLALU</div>
    <h2>Pasar ditutup!</h2>
    <div class="rank">${esc(rankTitle(total))}</div>
    <div class="numbers">
      <div><span>${rupiah(total)}</span><label>total rupiah seminggu</label></div>
      <div><span>${state.stats.served}</span><label>pelanggan dilayani</label></div>
      <div><span>${state.stats.longestWord} huruf</span><label>kata terpanjang</label></div>
      <div><span>${state.unlocked.size} / ${FEATS.length}</span><label>pencapaian</label></div>
    </div>
    <div class="feats-grid">
      ${unlocked.map((f) => `<div class="feat ${f.got ? 'got' : 'missed'}">${f.got ? '🏅' : '·'} <b>${esc(f.name)}</b><span>${esc(f.text)}</span></div>`).join('')}
    </div>
    <button class="big" data-action="restart">Main lagi &rsaquo;</button>
  </section>`;
}

/** Rebuild #app for the state's current screen. */
export function render(state) {
  const app = document.getElementById('app');
  if (!app) return;
  if (state.screen === 'title') app.innerHTML = titleScreen(state);
  else if (state.screen === 'play') app.innerHTML = playScreen(state);
  else if (state.screen === 'dayend') app.innerHTML = dayEndScreen(state);
  else app.innerHTML = endScreen(state);
  const status = document.getElementById('status');
  if (status) {
    status.textContent = state.screen === 'play' && state.customer
      ? `Hari ${state.day}. ${state.customer.regular.name} memesan ${state.customer.categoryName}, minimal ${state.customer.minLength} huruf. Rupiah ${state.rupiah}.`
      : state.screen;
  }
}
