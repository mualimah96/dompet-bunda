/* =====================================================================
 * DOMPET BUNDA — hal-dashboard.js: kondisi uang sekali pandang
 * ===================================================================== */
(function () {
  'use strict';
  const WAKTU = { pagi: ['wb_sunny', 'kuning', 10], siang: ['lunch_dining', 'pink', 15], malam: ['bedtime', 'biru', 24] };

  function kpi(k, ikon, warna, lencana, lw, judul, n, ket, bawah) { return '<section class="kartu kpi k-' + k + '"><div class="kpi-a">' + '<span class="kpi-i">' + ik(ikon) + '</span>' + UI.lencana(lencana, lw) + '</div><h2>' + judul + '</h2><strong class="' + (n < 0 ? 'keluar' : '') + '">' + H.rp(n) + '</strong><p>' + esc(ket) + '</p>' + bawah + '</section>'; }
  function pil(x, b, kunci) { const d = []; for (let i = 7; i >= 0; i--) { const k = LOGIKA.tambahBulan(b, -i); d.push([k, H.bulan(x, k)[kunci]]); } const m = Math.max.apply(null, d.map(function (z) { return z[1]; }).concat(1)); return '<div class="pil" role="img" aria-label="Delapan bulan terakhir">' + d.map(function (z) { const f = z[1] / m; return '<i data-tip="' + H.bln(z[0]) + '|' + H.rp(z[1]) + '" style="--t:' + (z[1] ? .45 + f * .55 : .35).toFixed(2) + ';--o:' + (z[1] ? .35 + f * .65 : .12).toFixed(2) + '"></i>'; }).join('') + '</div>'; }

  function kartuAtas(x, b, m, hari) {
    const T = Toko.T, anggaran = H.posUrut(T).reduce(function (s, p) { return s + (p.aktif ? p.anggaran_bulanan : 0); }, 0), siap = anggaran ? H.persen(Math.max(0, x.utama), anggaran) : 0;
    let tt = 0; T.Target.forEach(function (t) { if (t.status !== 'dipakai') tt += t.nominal_target; }); const pt = H.persen(x.danaTarget, tt), ns = Object.keys(m.sumber).length, pk = H.persen(m.keluar, m.masuk);
    return '<div class="empat">' +
      kpi('saldo', 'account_balance_wallet', 'pink', x.utama < 0 ? 'Minus' : 'Aman', x.utama < 0 ? 'merah' : 'putih', 'Saldo Bersih', x.utama, x.utama < 0 ? 'Uang utama kurang' : anggaran ? 'Cukup untuk ' + siap + '% isi ulang tanggal 1' : 'Uang utama belum dibagi', UI.batang(siap, 'tua')) +
      kpi('masuk', 'payments', 'mint', ns ? ns + ' sumber' : 'Belum ada', 'putih', '<span class="lbr">Total </span>Pemasukan', m.masuk, 'Sudah masuk ' + H.bln(b), pil(x, b, 'masuk')) +
      kpi('keluar', 'shopping_cart', 'kuning', m.masuk ? pk + '% terpakai' : m.nKeluar + ' catatan', 'putih', '<span class="lbr">Total </span>Pengeluaran', m.keluar, m.nKeluar + ' catatan di ' + H.bln(b), pil(x, b, 'keluar')) +
      kpi('tabungan', 'savings', 'biru', tt ? pt + '% target' : x.tabungan < 0 ? 'Minus' : 'Terjaga', 'putih', 'Tabungan', x.tabungan, 'Toples ' + H.rpr(x.pos.tabungan || 0) + ' · Target ' + H.rpr(x.danaTarget), UI.batang(tt ? pt : 100, 'biru-tua')) + '</div>';
  }

  function toples(p, saldo) {
    const minus = saldo < 0;
    return '<a class="toples' + (minus ? ' minus' : '') + (p.aktif ? '' : ' nonaktif') + '" href="#/toples/' + encodeURIComponent(p.id) + '" aria-label="' + esc(p.nama) + ', ' + (minus ? 'minus ' : 'sisa ') + H.rp(Math.abs(saldo)) + '"><b class="t-n"><span class="t-penuh">' + H.rp(saldo) + '</span><span class="t-sedang">' + H.rpr(saldo) + '</span><span class="t-kecil">' + H.ringkas(saldo) + '</span></b><span class="stoples"><i class="tutup"></i><i class="badan"><i class="isi-t w-' + p.warna + '" style="transform:scaleY(' + H.isiToples(saldo, p.anggaran_bulanan).toFixed(3) + ')"></i><i class="kilap"></i><i class="cap" style="color:' + (minus ? 'var(--bahaya)' : W_TUA[p.warna]) + '">' + ik(minus ? 'warning' : p.ikon) + '</i></i></span><span class="papan"></span><span class="t-nama">' + esc(p.nama) + '</span></a>';
  }
  function rak(x, b, m, hari) {
    const d = H.posRak(Toko.T, x), kol = Layar.kini === 'laptop' ? Math.min(8, Math.max(4, d.length)) : 4, sisa = d.reduce(function (s, p) { return s + (x.pos[p.id] || 0); }, 0), kini = H.hariIni().slice(0, 7), pakai = H.bulan(x, kini).keluar, hr = LOGIKA.hariDalamBulan(kini) - +hari.slice(8) + 1, bl = x.pos.belanja || 0;
    const isi = d.map(function (p) { return toples(p, x.pos[p.id] || 0); }); while (isi.length % kol) isi.push('<span class="toples hampa" aria-hidden="true"><span class="papan"></span></span>');
    return '<section class="kartu rak"><div class="kartu-k"><div><p class="kecil">Rak Toples Anggaran (' + d.length + ' Pos) · ' + hr + ' hari menuju tanggal 1</p><h2 class="besar ' + (sisa < 0 ? 'keluar' : '') + '">' + H.rp(sisa) + ' <span>tersisa dari ' + H.rp(sisa + pakai) + '</span></h2></div><a class="chip" href="#/toples/belanja">' + ik('shopping_basket') + '<span><b>' + esc(Trans.pos('belanja').nama) + '</b> · ' + (bl < 0 ? 'Minus ' : 'Sisa ') + H.rp(Math.abs(bl)) + (bl > 0 ? ' · ~' + H.rpr(bl / hr) + '/hari' : '') + '</span></a></div><div class="rak-g" style="--kol:' + kol + '">' + isi.join('') + '</div></section>';
  }

  function perhatian(x, hari) {
    const T = Toko.T, d = [], sn = LOGIKA.senin(hari);
    if (Toko.rusak) d.push('<div class="hal-p merah">' + UI.medali('warning', 'putih-m') + '<div><b>Tanggal Tidak Terbaca</b><span>' + Toko.rusak + ' baris di tab Transaksi (Google Sheets) belum dihitung. Tulis tanggalnya seperti 2026-12-26.</span></div></div>');
    if (x.utama < 0) d.push('<div class="hal-p merah">' + UI.medali('account_balance_wallet', 'putih-m') + '<div><b>Uang Utama Minus</b><span>Alokasi dan cicilan lebih besar dari pemasukan</span></div><strong>' + H.rpr(x.utama) + '</strong><div class="hal-a">' + UI.tombol('Catat Pemasukan', { k: 'utama kecil', a: 'catat', x: ' data-jenis="pemasukan"' }) + '</div></div>');
    H.posRak(T, x).forEach(function (p) { const s = x.pos[p.id] || 0; if (s < 0) d.push('<div class="hal-p merah">' + UI.medali('warning', 'putih-m') + '<div><b>Toples ' + esc(p.nama) + ' Minus</b><span>Melebihi isi toples ' + H.rp(-s) + '</span></div><strong>' + H.rpr(s) + '</strong><div class="hal-a"><a class="btn utama kecil" href="#/toples/' + encodeURIComponent(p.id) + '">Cek Toples</a>' + UI.tombol('Catat Tambahan', { k: 'polos kecil', a: 'catat', x: ' data-jenis="alokasi" data-pos="' + esc(p.id) + '"' }) + '</div></div>'); });
    const bl = Array.from(T.Belanja.values()).filter(function (b) { return b.minggu === sn; }), belum = bl.filter(function (b) { return !b.dibeli; }), harga = bl.filter(function (b) { return b.dibeli && !b.harga_asli; });
    if (belum.length) d.push('<div class="hal-p">' + UI.medali('shopping_basket', 'kuning') + '<div><b>Belanja Pekan Ini</b><span>' + belum.length + ' barang belum dibeli · ' + H.rpr(belum.reduce(function (s, b) { return s + b.perkiraan_harga; }, 0)) + '</span></div><a class="btn garis kecil" href="#/menu">Daftar</a></div>');
    if (harga.length) d.push('<div class="hal-p">' + UI.medali('payments', 'kuning') + '<div><b>Harga Asli Belum Diisi</b><span>' + harga.length + ' barang dibeli belum tercatat</span></div><a class="btn garis kecil" href="#/menu">Isi</a></div>');
    if (!H.posUrut(T).some(function (p) { return p.anggaran_bulanan > 0; })) d.unshift('<div class="hal-p">' + UI.medali('settings', 'biru') + '<div><b>Isi Anggaran Tiap Pos</b><span>Agar toples terisi otomatis tanggal 1</span></div><a class="btn garis kecil" href="#/pengaturan">Atur</a></div>');
    return { n: d.length, h: '<section class="kartu perhatian' + (d.length ? '' : ' sepi') + '"><div class="kartu-k"><h2>Perlu Perhatian</h2><span class="kecil">' + (d.length ? d.length + ' hal' : 'Semua aman') + '</span></div>' + (d.length ? d.slice(0, 4).join('') : UI.kosong('eco', 'Alhamdulillah, semua aman', 'Tidak ada toples yang minus.')) + '</section>' };
  }

  function rutin(x, b, hari) {
    const r = H.rutin(x, b, hari);
    return '<section class="kartu rutin"><div class="kartu-k"><h2>Catatan Rutin</h2><span class="kecil">' + r.hemat + ' hari hemat</span></div><div class="beruntun">' + UI.medali('eco', 'mint') + '<p><b>' + r.beruntun + '</b> hari berturut-turut</p></div><div class="kal-j"><b>' + H.bln(b) + '</b><span>' + r.catat + ' dari ' + r.lewat + ' hari tercatat</span></div><div class="kal">' + ['S', 'S', 'R', 'K', 'J', 'S', 'M'].map(function (h) { return '<i>' + h + '</i>'; }).join('') + r.sel.map(function (s) { return '<span class="' + (s.kini ? 'kini' : !s.dalam ? 'luar' : s.hemat ? 'hemat' : s.catat ? 'catat' : s.depan ? 'depan' : 'lewat') + '"' + (s.dalam && !s.depan ? ' data-tip="' + H.tgl(s.tgl) + '|' + (x.hariKeluar[s.tgl] ? 'Keluar ' + H.rp(x.hariKeluar[s.tgl]) : s.hemat ? 'Hari hemat, tanpa pengeluaran' : 'Belum ada catatan') + '"' : '') + '>' + s.no + '</span>'; }).join('') + '</div><p class="kal-l"><span><i class="catat"></i>Tercatat</span><span><i class="hemat"></i>Hari hemat</span></p></section>';
  }

  function menuKini(hari) {
    const T = Toko.T, belum = Array.from(T.Belanja.values()).some(function (b) { return b.minggu === LOGIKA.senin(hari) && !b.dibeli; }), jam = new Date().getHours();
    const d = LOGIKA.WAKTU.map(function (w) { const m = T.Menu.get(hari + '-' + w), i = WAKTU[w]; return '<li>' + UI.medali(i[0], i[1]) + '<div class="brs-t"><b>' + (m ? esc(m.nama_menu) : '<em>Belum diisi</em>') + '</b><span>' + H.namaHari(hari) + ' · ' + w[0].toUpperCase() + w.slice(1) + '</span></div>' + (!m ? '' : jam >= i[2] ? UI.lencana('Selesai', 'ungu') : belum ? UI.lencana('Belanja', 'kuning') : UI.lencana('Siap', 'mint')) + '</li>'; });
    return '<section class="kartu menu-k"><div class="kartu-k"><h2>Menu Pekan Ini</h2><a class="taut" href="#/menu">Lihat semua</a></div><ul class="kotak-k">' + d.join('') + '</ul></section>';
  }

  function menabung(x, hari) {
    const T = Toko.T, pk = LOGIKA.pekan(hari), w = ['biru', 'mint', 'kuning'], tr = Array.from(T.Target.values()).filter(function (t) { return t.status !== 'dipakai'; }).sort(function (a, b) { return a.tenggat < b.tenggat ? -1 : 1; }), gl = Array.from(T.Goals.values()).filter(function (g) { return g.tahun === pk.tahun; });
    const s = tr.slice(0, gl.length ? 3 : 4).map(function (t, i) { const n = x.target[t.id] || 0, p = H.persen(n, t.nominal_target), b = H.sisaBulan(hari, t.tenggat); return '<li class="tab-k"><div>' + UI.medali(Rencana.ikonTarget(t.nama), w[i % 3]) + '<div class="brs-t"><b>' + esc(t.nama) + '</b><span>' + H.rpr(n) + ' dari ' + H.rpr(t.nominal_target) + ' · ' + (n >= t.nominal_target ? 'tercapai' : b > 0 ? '~' + b + ' bln' : 'lewat tenggat') + '</span></div><em class="t-' + w[i % 3] + '">' + p + '%</em>' + UI.bulat('add', 'cicil', t.id, 'Cicil ' + t.nama, 'garis') + '</div>' + UI.batang(p, w[i % 3]) + '</li>'; });
    gl.slice(0, 2).forEach(function (g) { const r = H.goal(T, g), sudah = !!r.pekan[pk.pekan]; s.push('<li class="tab-k"><div>' + UI.medali(Rencana.ikonGoal(g.kategori), 'pink') + '<div class="brs-t"><b>Goal: ' + esc(g.nama) + '</b><span>' + r.selesai + ' dari ' + r.total + ' pekan</span></div><em class="t-pink">' + r.persen + '%</em><button type="button" class="bulat garis' + (sudah ? ' nyala' : '') + '" data-a="centangGoal" data-id="' + esc(g.id) + '" data-m="' + pk.pekan + '" aria-pressed="' + sudah + '" aria-label="Pekan ini selesai: ' + esc(g.nama) + '" title="Centang pekan ini">' + ik('check') + '</button></div>' + UI.batang(r.persen, 'pink') + '</li>'); });
    return '<section class="kartu menabung"><div class="kartu-k"><h2>Menabung Untuk</h2><span class="kecil">' + H.rpr(x.danaTarget) + ' terkumpul</span></div>' + (s.length ? '<ul class="tab-l">' + s.join('') + '</ul>' : UI.kosong('volunteer_activism', 'Belum ada target impian', 'Mulai dari satu impian, misalnya Umroh.', '<a class="btn utama" href="#/target">Buat Target</a>')) + '</section>';
  }

  Router.daftar('dashboard', {
    judul: 'Dashboard',
    gambar: function () {
      const x = Toko.x(), b = St.bulan, m = H.bulan(x, b), hari = H.hariIni(), kini = hari.slice(0, 7), n = Object.keys(H.bulan(x, kini).alokasi).length, minus = H.posRak(Toko.T, x).filter(function (p) { return (x.pos[p.id] || 0) < 0; }), l = H.laporan(Toko.T, x, b), k = H.kumulatif(x, b, hari), ph = perhatian(x, hari);
      const sub = (n ? 'Alokasi tanggal 1 sudah masuk ke ' + n + ' toples.' : 'Alokasi otomatis berikutnya 1 ' + H.bln(LOGIKA.tambahBulan(kini, 1)) + '.') + ' ' + (minus.length ? 'Toples ' + esc(minus.map(function (p) { return p.nama; }).join(', ')) + ' perlu perhatian.' : 'Semua toples masih aman.');
      const baru = x.urut.filter(function (t) { return t.jenis === 'pemasukan' || t.jenis === 'pengeluaran' || t.jenis === 'cicilan_target'; }).slice(0, 5);
      const beda = k.selisih, adaDulu = k.dulu[k.dulu.length - 1] > 0;
      return UI.kepala('Assalamu\'alaikum, ' + esc(Toko.set('nama_bunda', 'Bunda')) + '!', sub, Saring.bulan(b) + UI.tombol('Muat Ulang', { k: 'garis muat-ulang', i: 'sync', a: 'muatUlang' })) + '<div class="papan-d">' + kartuAtas(x, b, m, hari) + rak(x, b, m, hari) + ph.h + rutin(x, b, hari) + menuKini(hari) +
        '<section class="kartu banding"><div class="kartu-k"><div><h2>Pengeluaran, bulan ini vs lalu</h2><p class="kecil">' + (adaDulu ? H.rp(Math.abs(beda)) + (beda >= 0 ? ' lebih hemat' : ' lebih banyak') + ' dibanding ' + H.BULAN[+k.lalu.slice(5) - 1] + (k.berjalan ? ' di tanggal yang sama' : '') : 'Belum ada catatan ' + H.bln(k.lalu) + ' untuk dibandingkan') + '</p></div><div class="leg"><span><i class="l-ini"></i>' + H.BULAN[+b.slice(5) - 1] + '</span><span><i class="l-dulu"></i>' + H.BULAN[+k.lalu.slice(5) - 1] + '</span></div></div><div class="g-garis" data-g="garis"></div></section>' + menabung(x, hari) +
        '<section class="kartu kemana"><div class="kartu-k"><h2>Ke mana pengeluaran pergi</h2><a class="taut" href="#/laporan">Detail Laporan</a></div>' + Grafik.donatLegenda(l, 6) + '</section>' +
        '<section class="kartu terbaru"><div class="kartu-k"><h2>Transaksi Terbaru</h2><a class="taut" href="#/catat">Lihat semua</a></div>' + (baru.length ? '<ul class="kotak-k">' + baru.map(function (t) { const f = Trans.info(t); return '<li><button type="button" data-a="ubahTransaksi" data-id="' + esc(t.id) + '">' + UI.medali(f.i, f.w) + '<span class="brs-t"><b>' + esc(t.keterangan || Trans.JENIS[t.jenis]) + '</b><span>' + esc(f.n) + ' · ' + H.tglPendek(t.tanggal, hari) + '</span></span><strong class="nom ' + f.k + '">' + f.t + H.rp(t.nominal) + '</strong></button></li>'; }).join('') + '</ul>' : UI.kosong('receipt_long', 'Belum ada transaksi', 'Catatan pertama akan muncul di sini.', UI.tombol('Catat Transaksi', { k: 'utama', i: 'add', a: 'catat' }))) + '</section></div>';
    },
    setelah: function (w) { Grafik.garis($('[data-g=garis]', w), H.kumulatif(Toko.x(), St.bulan, H.hariIni())); },
    saring: function (k, v) { St.bulan = v; Router.gambar(); },
    aksi: { cicil: function (t) { Trans.form({ jenis: 'cicilan_target', target_id: t.dataset.id }); } }
  });
  Aksi.centangGoal = function (t) { UI.langsung('goals.centang', { goal_id: t.dataset.id, minggu: +t.dataset.m, selesai: t.getAttribute('aria-pressed') !== 'true' }); };
  Aksi.muatUlang = function (t) { t.classList.add('putar'); t.disabled = true; Toko.segarkan(true).then(function () { UI.toast('Data sudah sinkron dengan Google Sheets.'); }, function (e) { if (e.code !== 'AUTH_REQUIRED') UI.toast(e.message, 'gagal'); }).then(function () { $$('.muat-ulang').forEach(function (b) { b.classList.remove('putar'); b.disabled = false; }); }); };
})();
