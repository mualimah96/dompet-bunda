/* =====================================================================
 * DOMPET BUNDA — hal-laporan.js: laporan bulanan di layar & unduhan satu gambar JPG
 * Layar dan JPG memakai hitungan yang sama (H.laporan), jadi isinya selalu cocok.
 * ===================================================================== */
(function () {
  'use strict';
  const beda = function (n) { return (n > 0 ? '+' : '') + H.rp(n); };
  Router.daftar('laporan', {
    judul: 'Laporan Bulanan',
    gambar: function () {
      const l = H.laporan(Toko.T, Toko.x(), St.bulan), ta = l.pos.reduce(function (s, p) { return s + p.anggaran; }, 0);
      return UI.kepala('Laporan Bulanan', H.bln(l.bulan) + ' · Ringkasan pemasukan, anggaran vs aktual toples, dan grafik.', Saring.bulan(l.bulan) + UI.tombol('Unduh JPG', { k: 'utama', i: 'download', a: 'unduh' })) +
        '<div class="tiga"><section class="kartu angka-k w-mint"><h2>Total Pemasukan</h2><strong>' + H.rp(l.masuk) + '</strong><p>' + l.sumber.length + ' sumber</p></section><section class="kartu angka-k w-pink"><h2>Total Pengeluaran</h2><strong>' + H.rp(l.keluar) + '</strong><p>' + (l.masuk ? H.persen(l.keluar, l.masuk) + '% dari pemasukan' : l.potongan.length + ' pos terpakai') + '</p></section><section class="kartu angka-k w-biru"><h2>Selisih</h2><strong class="' + (l.masuk - l.keluar < 0 ? 'keluar' : '') + '">' + beda(l.masuk - l.keluar) + '</strong><p>' + (l.cicilan ? 'Cicilan target ' + H.rp(l.cicilan) : 'Pemasukan dikurangi pengeluaran') + '</p></section></div>' +
        '<div class="dua-k"><section class="kartu"><div class="kartu-k"><h2>Persentase Pengeluaran per Pos</h2></div>' + Grafik.donatLegenda(l, 8) + '</section><section class="kartu"><div class="kartu-k"><h2>Pemasukan vs Pengeluaran</h2><div class="leg"><span><i class="l-masuk"></i>Masuk</span><span><i class="l-ini"></i>Keluar</span></div></div><div class="g-batang" data-g="batang"></div></section></div>' +
        '<div class="satu-dua"><section class="kartu"><div class="kartu-k"><h2>Pemasukan per Sumber</h2></div>' + (l.sumber.length ? '<ul class="dl">' + l.sumber.map(function (s) { return '<li><span>' + esc(s.nama) + '</span><b class="masuk">' + H.rp(s.nominal) + '</b></li>'; }).join('') + '<li class="total"><span>Total</span><b>' + H.rp(l.masuk) + '</b></li></ul>' : UI.kosong('payments', 'Belum ada pemasukan', '')) + '</section>' +
        '<section class="kartu"><div class="kartu-k"><h2>Anggaran vs Aktual per Pos</h2></div><div class="gulir"><table class="tabel banding-t"><thead><tr><th>Pos Toples</th><th>Anggaran</th><th>Aktual</th><th>Selisih</th></tr></thead><tbody>' + l.pos.map(function (p) { return '<tr' + (p.selisih < 0 ? ' class="minus"' : '') + '><td>' + esc(p.nama) + '<small>dari ' + H.rp(p.anggaran) + '</small></td><td>' + H.rp(p.anggaran) + '</td><td>' + H.rp(p.aktual) + '</td><td class="' + (p.selisih < 0 ? 'keluar' : 'masuk') + '">' + beda(p.selisih) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td>Total</td><td>' + H.rp(ta) + '</td><td>' + H.rp(l.keluar) + '</td><td>' + beda(ta - l.keluar) + '</td></tr></tfoot></table></div><ul class="dl"><li><span>Disetor ke Tabungan</span><b>' + H.rp(l.setor) + '</b></li><li><span>Ditarik dari Tabungan</span><b>' + H.rp(l.tarik) + '</b></li></ul><p class="keterangan">Tabungan terpisah dari toples, jadi tidak dihitung sebagai anggaran maupun pengeluaran.</p></section></div>' +
        '<section class="kartu"><div class="kartu-k"><h2>Rincian Transaksi</h2><span class="kecil">' + l.rincian.length + ' catatan</span></div>' + (l.rincian.length ? '<div class="gulir"><table class="tabel rinci"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Pos / Sumber</th><th>Nominal</th></tr></thead><tbody>' + l.rincian.map(function (t) { const f = Trans.info(t); return '<tr><td>' + H.tglPendek(t.tanggal) + '</td><td>' + esc(t.keterangan) + '<small>' + esc(f.n) + '</small></td><td>' + esc(f.n) + '</td><td class="' + f.k + '">' + f.t + H.rp(t.nominal) + '</td></tr>'; }).join('') + '</tbody></table></div>' : UI.kosong('receipt_long', 'Belum ada transaksi', 'Catatan ' + H.bln(l.bulan) + ' akan tampil di sini.')) + '</section>';
    },
    setelah: function (w) { const l = H.laporan(Toko.T, Toko.x(), St.bulan); Grafik.batang($('[data-g=batang]', w), l.batang, l.bulan); },
    saring: function (k, n) { St.bulan = n; Router.gambar(); },
    aksi: {
      unduh: function (t) {
        t.disabled = true; const l = H.laporan(Toko.T, Toko.x(), St.bulan);
        LaporanJpg(l).then(function (b) {
          const nama = 'Laporan Dompet Bunda ' + H.bln(l.bulan) + '.jpg', f = new File([b], nama, { type: 'image/jpeg' }), u = URL.createObjectURL(b), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), bagi = navigator.canShare && navigator.canShare({ files: [f] });
          const simpan = function () { const a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); };
          if (!ios) simpan();
          UI.jendela({ judul: 'Laporan ' + H.bln(l.bulan), sub: ios ? 'Ketuk Simpan / Bagikan lalu pilih "Simpan Gambar". Bisa juga tekan lama gambarnya.' : 'Gambar sudah diunduh ke perangkat Bunda.', k: 'lebar', isi: '<img class="pratinjau" src="' + u + '" alt="Laporan ' + H.bln(l.bulan) + '">', kaki: (bagi ? UI.tombol('Simpan / Bagikan', { k: 'utama', i: 'share', a: 'bagi' }) : '') + (ios && bagi ? '' : UI.tombol('Unduh Lagi', { k: bagi ? 'lembut' : 'utama', i: 'download', a: 'lagi' })), aksi: { bagi: function () { navigator.share({ files: [f] }).catch(function () { }); }, lagi: simpan }, saatTutup: function () { setTimeout(function () { URL.revokeObjectURL(u); }, 30000); } });
        }, function (e) { UI.toast('Gambar laporan gagal dibuat. ' + e.message, 'gagal'); }).then(function () { t.disabled = false; });
      }
    }
  });
})();

/* ---------- Pembuat gambar: digambar langsung ke kanvas, tanpa pustaka ---------- */
function LaporanJpg(l) {
  'use strict';
  const siap = document.fonts && document.fonts.load ? Promise.all([500, 700, 800].map(function (b) { return document.fonts.load(b + ' 16px Nunito'); })).catch(function () { }) : Promise.resolve();
  return siap.then(function () {
    const L = 1080, P = 40, G = 24, T = '#4B3A63', R = '#685681', GRS = '#E4D8FF', MER = '#B0204A', HIJ = '#1E6B43', K = (L - P * 2 - G) / 2;
    const dp = Grafik.potongan(l, 8), nKol = l.rincian.length > 150 ? 2 : 1, brs = Math.ceil(l.rincian.length / nKol), ta = l.pos.reduce(function (s, p) { return s + p.anggaran; }, 0);
    const hAtas = 168, hKpi = 118, hGraf = Math.max(300, 96 + dp.length * 30), hTab = 104 + Math.max(l.pos.length + 2, l.sumber.length) * 40 + 24, hRin = 84 + (nKol === 1 ? 30 : 0) + Math.max(1, brs) * 32 + 16;
    const TT = hAtas + hKpi + G + hGraf + G + hTab + G + hRin + 72, S = Math.min(2, Math.sqrt(16e6 / (L * TT)), 16000 / TT);
    const c = document.createElement('canvas'); c.width = Math.round(L * S); c.height = Math.round(TT * S); const g = c.getContext('2d'); if (!g) throw new Error('Kanvas tidak tersedia.'); g.scale(S, S);
    const huruf = function (u, b) { g.font = (b || 500) + ' ' + u + 'px Nunito, system-ui, sans-serif'; };
    const muat = function (s, w) { s = String(s); if (g.measureText(s).width <= w) return s; while (s.length > 1 && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const tulis = function (s, x, y, u, b, w, r, maks) { huruf(u, b); g.fillStyle = w || T; g.textAlign = r || 'left'; g.fillText(maks ? muat(s, maks) : s, x, y); };
    const kotak = function (x, y, w, h, r, isi, grs) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else { r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); } if (isi) { g.fillStyle = isi; g.fill(); } if (grs) { g.strokeStyle = grs; g.lineWidth = 1; g.stroke(); } };
    const garis = function (x1, x2, y) { g.strokeStyle = GRS; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke(); };
    const beda = function (n) { return (n > 0 ? '+' : '') + H.rp(n); };
    g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, L, TT);
    /* kepala */
    kotak(P, 36, 60, 60, 18, '#FFD3E2'); g.strokeStyle = T; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.rect(P + 21, 50, 18, 6); g.stroke(); kotak(P + 17, 56, 26, 28, 7, '#FFFFFF'); g.strokeStyle = T; g.lineWidth = 3; g.stroke(); kotak(P + 20, 70, 20, 11, 4, '#FFE9A3');
    tulis('Laporan Bulanan', P + 78, 62, 32, 800); tulis('Dompet Bunda · ' + H.bln(l.bulan), P + 78, 90, 18, 700, R); tulis('Dibuat ' + H.tgl(H.hariIni()), L - P, 62, 15, 700, R, 'right');
    /* tiga angka utama */
    let y = hAtas - 40; const k3 = (L - P * 2 - G * 2) / 3;
    [['Total Pemasukan', H.rp(l.masuk), '#DDF3E5', T], ['Total Pengeluaran', H.rp(l.keluar), '#FFE1EB', T], ['Selisih', beda(l.masuk - l.keluar), '#DDEBFF', l.masuk - l.keluar < 0 ? MER : T]].forEach(function (a, i) { const x = P + i * (k3 + G); kotak(x, y, k3, hKpi, 20, a[2], GRS); tulis(a[0], x + 22, y + 40, 16, 700, R); tulis(a[1], x + 22, y + 82, 30, 800, a[3], 'left', k3 - 44); });
    y += hKpi + G;
    /* donat */
    kotak(P, y, K, hGraf, 20, '#FFFFFF', GRS); tulis('Persentase Pengeluaran per Pos', P + 24, y + 42, 19, 800);
    if (l.keluar) {
      const cx = P + 98, cy = y + 64 + (hGraf - 84) / 2, celah = dp.length > 1 ? .035 : 0; let a = -Math.PI / 2;
      dp.forEach(function (d) { const f = d.n / l.keluar * Math.PI * 2, z = Math.min(celah, f / 3); g.strokeStyle = W_ISI[d.warna]; g.lineWidth = 28; g.beginPath(); g.arc(cx, cy, 60, a + z / 2, a + f - z / 2); g.stroke(); a += f; });
      tulis(H.rpr(l.keluar, 2), cx, cy + 3, 17, 800, T, 'center', 86); tulis('Total Keluar', cx, cy + 20, 11.5, 700, R, 'center');
      const y0 = cy - dp.length * 15 + 5; dp.forEach(function (d, i) { const yy = y0 + i * 30 + 15; g.beginPath(); g.arc(P + 196, yy - 5, 6.5, 0, 7); g.fillStyle = W_ISI[d.warna]; g.fill(); g.strokeStyle = W_TUA[d.warna]; g.lineWidth = 1; g.stroke(); const nl = H.rp(d.n) + ' · ' + Math.round(d.n / l.keluar * 100) + '%'; tulis(nl, P + K - 22, yy, 14, 700, R, 'right'); const wn = g.measureText(nl).width; tulis(d.nama, P + 210, yy, 14.5, 700, T, 'left', K - 210 - 22 - wn - 8); });
    } else tulis('Belum ada pengeluaran.', P + 24, y + 90, 16, 500, R);
    /* batang */
    const bx = P + K + G; kotak(bx, y, K, hGraf, 20, '#FFFFFF', GRS); tulis('Pemasukan vs Pengeluaran', bx + 24, y + 42, 19, 800);
    [['Masuk', '#8FD3AB', bx + K - 158], ['Keluar', '#F59DBD', bx + K - 84]].forEach(function (a) { kotak(a[2], y + 30, 12, 12, 4, a[1]); tulis(a[0], a[2] + 17, y + 41, 14, 700, T); });
    { const x0 = bx + 20, w = K - 40, dsr = y + hGraf - 44, tg = hGraf - 150, m = Math.max.apply(null, l.batang.map(function (b) { return Math.max(b.masuk, b.keluar); }).concat(1)), gg = w / 6; garis(x0, x0 + w, dsr); l.batang.forEach(function (b, i) { const q = x0 + gg * i + gg / 2; [[b.masuk, '#8FD3AB', q - 28], [b.keluar, '#F59DBD', q + 2]].forEach(function (z) { const h = z[0] ? Math.max(3, z[0] / m * tg) : 0; if (h) { kotak(z[2], dsr - h, 26, h, Math.min(6, h / 2), z[1]); tulis(H.ringkas(z[0]), z[2] + 13, dsr - h - 6, 11.5, 700, R, 'center'); } }); tulis(H.blnPendek(b.b), q, dsr + 24, 14, b.b === l.bulan ? 800 : 700, b.b === l.bulan ? T : R, 'center'); }); }
    y += hGraf + G;
    /* sumber + anggaran */
    const wS = 320, wA = L - P * 2 - G - wS, ax = P + wS + G; kotak(P, y, wS, hTab, 20, '#FFFFFF', GRS); tulis('Pemasukan per Sumber', P + 24, y + 42, 19, 800);
    let yy = y + 88; l.sumber.forEach(function (s) { tulis(s.nama, P + 24, yy, 16, 500, T, 'left', 140); tulis(H.rp(s.nominal), P + wS - 24, yy, 16, 700, HIJ, 'right'); garis(P + 24, P + wS - 24, yy + 14); yy += 40; }); tulis('Total', P + 24, yy, 16, 800); tulis(H.rp(l.masuk), P + wS - 24, yy, 16, 800, T, 'right');
    kotak(ax, y, wA, hTab, 20, '#FFFFFF', GRS); tulis('Anggaran vs Aktual per Pos', ax + 24, y + 42, 19, 800); const ks = [ax + wA - 320, ax + wA - 172, ax + wA - 24]; ['Anggaran', 'Aktual', 'Selisih'].forEach(function (s, i) { tulis(s, ks[i], y + 76, 14, 700, R, 'right'); }); tulis('Pos Toples', ax + 24, y + 76, 14, 700, R); garis(ax + 24, ax + wA - 24, y + 88);
    yy = y + 114; l.pos.forEach(function (p) { if (p.selisih < 0) { g.fillStyle = '#FFF5F8'; g.fillRect(ax + 12, yy - 25, wA - 24, 39); } tulis(p.nama, ax + 24, yy, 16, 500, T, 'left', 190); tulis(H.rp(p.anggaran), ks[0], yy, 16, 500, T, 'right'); tulis(H.rp(p.aktual), ks[1], yy, 16, 500, T, 'right'); tulis(beda(p.selisih), ks[2], yy, 16, 700, p.selisih < 0 ? MER : HIJ, 'right'); garis(ax + 24, ax + wA - 24, yy + 14); yy += 40; });
    tulis('Total', ax + 24, yy, 16, 800); [ta, l.keluar].forEach(function (n, i) { tulis(H.rp(n), ks[i], yy, 16, 800, T, 'right'); }); tulis(beda(ta - l.keluar), ks[2], yy, 16, 800, ta - l.keluar < 0 ? MER : HIJ, 'right');
    yy += 40; tulis('Tabungan (bukan pengeluaran)', ax + 24, yy, 15, 700, R); tulis('Disetor ' + H.rp(l.setor) + ' · Ditarik ' + H.rp(l.tarik), ax + wA - 24, yy, 15, 700, T, 'right');
    y += hTab + G;
    /* rincian transaksi */
    kotak(P, y, L - P * 2, hRin, 20, '#FFFFFF', GRS); tulis('Rincian Transaksi', P + 24, y + 42, 19, 800); tulis(l.rincian.length + ' catatan', L - P - 24, y + 42, 14, 700, R, 'right');
    if (!l.rincian.length) tulis('Belum ada transaksi.', P + 24, y + 84, 16, 500, R);
    else if (nKol === 1) { ['Tanggal', 'Keterangan', 'Pos / Sumber', 'Nominal'].forEach(function (s, i) { tulis(s, [P + 24, P + 118, P + 590, L - P - 24][i], y + 80, 14, 700, R, i === 3 ? 'right' : 'left'); }); garis(P + 24, L - P - 24, y + 92); }
    const wk = (L - P * 2 - 48 - (nKol - 1) * 32) / nKol;
    l.rincian.forEach(function (t, i) { const kl = Math.floor(i / brs), x = P + 24 + kl * (wk + 32), q = y + (nKol === 1 ? 116 : 80) + (i % brs) * 32, f = Trans.info(t), n = f.t + H.rp(t.nominal), w = f.k === 'keluar' ? MER : HIJ; tulis(H.tglPendek(t.tanggal), x, q, 15, 700, R); if (nKol === 1) { tulis(t.keterangan, x + 94, q, 15, 500, T, 'left', 450); tulis(f.n, x + 566, q, 15, 500, R, 'left', 190); } else tulis(t.keterangan + ' · ' + f.n, x + 62, q, 14, 500, T, 'left', wk - 62 - 116); tulis(n, x + wk, q, 15, 700, w, 'right'); if (i % brs < brs - 1) garis(x, x + wk, q + 10); });
    tulis('Dompet Bunda · Keuangan Rumah Tangga', L / 2, TT - 28, 14, 700, R, 'center');
    return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('Coba pilih bulan lain.')); }, 'image/jpeg', .92); });
  });
}
