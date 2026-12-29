/* =====================================================================
 * DOMPET BUNDA — app.js: kerangka, masuk dengan Google, dan alur buka aplikasi
 * ===================================================================== */
(function () {
  'use strict';
  const MENU = [['dashboard', 'Dashboard', 'dashboard'], ['catat', 'Catat Transaksi', 'receipt_long'], ['target', 'Target Impian', 'volunteer_activism'], ['goals', 'Goals 1 Tahun', 'flag'], ['menu', 'Menu & Belanja', 'restaurant_menu'], ['catatan', 'Catatan Harian', 'edit_note'], ['laporan', 'Laporan', 'bar_chart'], ['pengaturan', 'Pengaturan', 'settings']];
  const dua = function (i) { return ik(i, 'i-g') + ik(i + '-f', 'i-p'); };
  const STATUS = { tersimpan: ['cloud_done', 'Tersimpan', 'Google Sheets aktif'], menyimpan: ['sync', 'Menyimpan…', 'Menyimpan…'], putus: ['cloud_off', 'Belum terkirim', 'Belum terkirim'] };

  function kerangka() {
    const nm = Toko.set('nama_bunda', 'Bunda');
    $('#app').innerHTML = '<button type="button" class="lompat" data-a="lompat">Lompat ke isi</button>' +
      '<aside class="samping"><div class="merek">' + UI.medali('savings-f', 'pink', 'besar') + '<div><b>Dompet Bunda</b><span>Keuangan Rumah Tangga</span></div></div><button type="button" class="btn utama catat-s" data-a="catat" aria-label="Catat Transaksi">' + ik('add_circle') + '<span>Catat Transaksi</span></button><nav aria-label="Menu utama">' + MENU.map(function (m) { return '<a href="#/' + m[0] + '" data-menu="' + m[0] + '" title="' + esc(m[1]) + '">' + dua(m[2]) + '<span>' + esc(m[1]) + '</span></a>'; }).join('') + '</nav><div class="samping-b">' + modeHtml('Mode Tampilan') + '<a class="akun" href="#/pengaturan" title="Pengaturan akun"><i>' + esc(inisial(nm)) + '</i><div><b data-nama>' + esc(nm) + '</b><span data-status></span></div></a></div></aside>' +
      '<header class="atas">' + UI.medali('savings-f', 'pink') + '<div><b>Dompet Bunda</b><span data-atas></span></div><span class="pil-s" data-status-hp role="status"></span></header>' +
      '<div class="tengah"><div class="pita" id="pita" hidden></div><main id="isi" tabindex="-1" aria-busy="true">' + tulang() + '</main></div>' +
      '<nav class="bawah" aria-label="Menu cepat">' + [['dashboard', 'Dashboard', 'dashboard'], ['catat', 'Catat', 'add_circle'], ['target', 'Target', 'volunteer_activism'], ['laporan', 'Laporan', 'bar_chart']].map(function (m) { return '<a href="#/' + m[0] + '" data-menu="' + m[0] + '">' + dua(m[2]) + '<span>' + m[1] + '</span></a>'; }).join('') + '<button type="button" data-a="lainnya" data-menu="lainnya">' + ik('menu') + '<span>Lainnya</span></button></nav>';
    status();
  }
  const inisial = function (n) { return n.trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase() || 'B'; };
  function tulang() { return '<div class="tulang"><i class="t1"></i><div class="empat">' + '<i class="t2"></i>'.repeat(4) + '</div><i class="t3"></i><i class="t3"></i></div>'; }
  function status() {
    const s = STATUS[Toko.status], a = $('[data-status]'), b = $('[data-status-hp]'), p = $('#pita'); if (!a) return; a.textContent = s[2]; b.innerHTML = ik(s[0]) + '<span>' + s[1] + '</span>'; b.className = 'pil-s s-' + Toko.status;
    $('[data-atas]').textContent = H.bln(H.hariIni().slice(0, 7)); const n = Toko.belumTerkirim(); p.hidden = Toko.status !== 'putus';
    if (!p.hidden) p.innerHTML = ik('cloud_off') + '<span><b>' + n + ' perubahan belum terkirim.</b> ' + esc(Toko.pesan || '') + ' Isian Bunda aman dan dikirim otomatis saat tersambung.</span>' + UI.tombol('Coba Sekarang', { k: 'garis kecil', a: 'kirimUlang' });
  }

  /* ---------- aksi umum ---------- */
  Aksi.mode = function (t) { Layar.pilih(t.dataset.m); $$('[data-a=mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === Layar.pilihan); }); Router.gambar(); };
  Aksi.lompat = function () { $('#isi').focus(); };
  Aksi.kirimUlang = function () { Toko.kirimSekarang(); };
  Aksi.lainnya = function () { UI.jendela({ judul: 'Menu Lainnya', k: 'kecil', kaki: '', isi: '<nav class="lain" aria-label="Menu lainnya">' + MENU.filter(function (m) { return ['dashboard', 'target', 'laporan'].indexOf(m[0]) < 0; }).map(function (m) { return '<a href="#/' + m[0] + '">' + ik(m[2]) + '<span>' + (m[0] === 'catat' ? 'Riwayat Transaksi' : esc(m[1])) + '</span>' + ik('chevron_right') + '</a>'; }).join('') + '</nav>' }); };
  document.addEventListener('click', function (e) { if (e.target.closest('.bawah [data-menu=catat]') && Toko.siap) setTimeout(function () { Trans.form({}); }, 0); });   // di HP, "Catat" langsung membuka formulir

  /* ---------- pasang di layar utama ---------- */
  let undangan = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); undangan = e; }); addEventListener('appinstalled', function () { undangan = null; UI.toast('Dompet Bunda sudah terpasang.'); });
  window.pasangPwa = function () {
    if (undangan) { undangan.prompt(); undangan = null; return; }
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    UI.jendela({ judul: 'Pasang di Layar Utama', k: 'kecil', isi: '<ol class="langkah">' + (ios ? '<li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambahkan ke Layar Utama</b>, lalu <b>Tambah</b>.</li>' : '<li>Buka halaman ini di <b>Chrome</b>.</li><li>Ketuk menu <b>⋮</b> di kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li>') + '</ol>', kaki: UI.tombol('Mengerti', { k: 'utama', x: ' data-tutup' }) });
  };

  /* ---------- layar masuk ---------- */
  const alamat = function () { return location.origin + location.pathname.replace(/index\.html$/, ''); };
  function layarMasuk(pesan) {
    UI.tutupSemua(); document.title = 'Masuk — Dompet Bunda';
    const siap = API.siap();
    $('#app').innerHTML = '<main class="masuk-l"><section class="kartu masuk-k"><div class="hias" aria-hidden="true">' + [['mint', .55, 'shopping_basket'], ['pink', .85, 'savings'], ['kuning', .4, 'school']].map(function (t) { return '<span class="stoples"><i class="tutup"></i><i class="badan"><i class="isi-t w-' + t[0] + '" style="transform:scaleY(' + t[1] + ')"></i><i class="kilap"></i><i class="cap">' + ik(t[2]) + '</i></i></span>'; }).join('') + '<span class="papan"></span></div><h1>Dompet Bunda</h1><p>Assalamu\'alaikum, Bunda. Masuk dengan akun Google pemilik aplikasi.</p><div id="google" class="google">' + (siap ? '<span class="google-t">Menyiapkan tombol Google…</span>' : '') + '</div><p class="masuk-p" id="pesan" role="alert"' + (pesan ? '' : ' hidden') + '>' + esc(pesan || '') + '</p><button type="button" class="taut" id="lewat" hidden>Tombol tidak muncul? Masuk lewat halaman Google</button></section></main>';
    if (!siap) return pesanMasuk('Aplikasi belum tersambung ke server. Isi alamat /exec di js/config.js sesuai panduan pemasangan.');
    API.bangunkan(); const cid = Simpanan.ambil('cid'); if (cid) pasangGoogle(cid);
    API.kirim('auth.config').then(function (c) { if (!c.clientId) return pesanMasuk('GOOGLE_CLIENT_ID belum diisi di Script Properties. Lihat panduan bagian Login Google.'); if (c.clientId !== cid) { Simpanan.taruh('cid', c.clientId); pasangGoogle(c.clientId); } }, function (e) { if (!cid) pesanMasuk(e.message); });
  }
  function pesanMasuk(p) { const e = $('#pesan'); if (!e) return; e.hidden = !p; e.textContent = p || ''; const g = $('#google .google-t'); if (g) g.remove(); }
  let skrip = null;
  function pasangGoogle(cid) {
    const l = $('#lewat'); if (!l) return; l.hidden = false; l.onclick = function () { const n = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); Simpanan.taruh('nonce', n); location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: cid, redirect_uri: alamat(), response_type: 'id_token', scope: 'openid email profile', nonce: n, state: n, prompt: 'select_account' }); };
    skrip = skrip || new Promise(function (ok, no) { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = function () { skrip = null; no(); }; document.head.appendChild(s); });
    skrip.then(function () { const g = $('#google'); if (!g) return; google.accounts.id.initialize({ client_id: cid, callback: function (r) { masuk(r.credential); }, cancel_on_tap_outside: false }); g.innerHTML = ''; google.accounts.id.renderButton(g, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'id', width: 280 }); }, function () { if ($('#pesan') && $('#pesan').hidden) pesanMasuk('Tombol Google tidak bisa dimuat. Periksa internet, atau pakai tautan di bawah.'); });
  }
  function masuk(idToken) {
    const g = $('#google'); if (g) g.innerHTML = '<span class="google-t">' + ik('sync', 'putar-i') + 'Membuka toples Bunda…</span>'; pesanMasuk('');
    API.kirim('auth.masuk', { id_token: idToken }).then(function (d) { Sesi.mulai(d.token, d.me); mulai(d.boot); }, function (e) { layarMasuk(e.message); });
  }
  function kembaliDariGoogle() {                                   // cadangan masuk lewat halaman Google: hasilnya ada di alamat setelah tanda #
    if (!/^#(.*&)?(id_token|error)=/.test(location.hash)) return false;
    const q = new URLSearchParams(location.hash.slice(1)), n = Simpanan.ambil('nonce'); Simpanan.buang('nonce'); history.replaceState(null, '', alamat()); layarMasuk();
    try { const t = q.get('id_token'), isi = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (!n || q.get('state') !== n || isi.nonce !== n) throw 0; masuk(t); } catch (e) { pesanMasuk('Masuk dibatalkan atau kedaluwarsa. Coba sekali lagi.'); }
    return true;
  }

  /* ---------- buka aplikasi ---------- */
  function mulai(boot) { St.bulan = H.hariIni().slice(0, 7); kerangka(); if (boot) Toko.pasang(boot); if (Toko.siap) Router.gambar(true); }
  Toko.saat('ubah', function () { const n = $('[data-nama]'); if (n) { n.textContent = Toko.set('nama_bunda', 'Bunda'); n.closest('.akun').firstElementChild.textContent = inisial(n.textContent); } if ($('#isi')) Router.gambar(); });
  Toko.saat('status', function (s) { status(); if (s === 'putus-baru') UI.toast('Belum terkirim: ' + (Toko.pesan || 'sambungan terputus') + ' Akan dicoba lagi otomatis.', 'gagal'); });
  Sesi.saatBerakhir = function (p) { layarMasuk(p); };

  function segarDiam() { if (!Sesi.token || !Toko.siap || document.hidden || Toko.status !== 'tersimpan') return; Toko.segarkan().catch(function () { }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - Toko.waktu > 45000) segarDiam(); });
  setInterval(function () { if (Date.now() - Toko.waktu > 240000) segarDiam(); }, 60000);
  let hariLalu = H.hariIni(); setInterval(function () { const h = H.hariIni(); if (h !== hariLalu) { if (St.bulan === hariLalu.slice(0, 7)) St.bulan = h.slice(0, 7); hariLalu = h; if ($('#isi') && Toko.siap) Router.gambar(); segarDiam(); } }, 30000);
  let lebar = document.documentElement.clientWidth; addEventListener('resize', tunda(function () { const w = document.documentElement.clientWidth; if (Math.abs(w - lebar) < 8) return; lebar = w; Layar.terapkan(); if ($('#isi') && Toko.siap && !UI.adaJendela()) Router.gambar(); }, 150));

  if (!kembaliDariGoogle()) {
    if (!API.siap() || !Sesi.pulihkan()) layarMasuk();
    else {
      const ada = Toko.pulihkan(); mulai();
      Toko.segarkan().then(function () { if (!ada && Toko.siap) Toko.simpanCuplikan(); }, function (e) { if (ada || e.code === 'AUTH_REQUIRED') return; $('#isi').innerHTML = '<section class="kartu">' + UI.kosong('cloud_off', 'Data belum bisa dimuat', e.message, UI.tombol('Coba Lagi', { k: 'utama', i: 'sync', a: 'cobaLagi' })) + '</section>'; });
    }
  }
  Aksi.cobaLagi = function () { location.reload(); };
  document.addEventListener('click', function (e) { if (!Toko.siap && e.target.closest('[data-a=cobaLagi]')) location.reload(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
})();
