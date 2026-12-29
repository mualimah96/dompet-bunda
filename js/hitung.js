/* =====================================================================
 * DOMPET BUNDA — hitung.js: semua angka di layar dihitung dari daftar transaksi
 * Satu kali jalan untuk seluruh data, hasilnya dipakai ulang sampai ada perubahan.
 * ===================================================================== */
var H = (function () {
  'use strict';
  const L = LOGIKA;
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  /* ---------- format ---------- */
  const rp = L.rp;
  function desimal(n, d) { return n.toFixed(d).replace(/\.?0+$/, '').replace('.', ','); }
  function ringkas(n, d) {                                       // 1300000 → 1,3jt
    const a = Math.abs(n), t = n < 0 ? '-' : '';
    if (a >= 1e9) return t + desimal(a / 1e9, d || 1) + 'M';
    if (a >= 999500) return t + desimal(a / 1e6, d || 1) + 'jt';
    if (a >= 1e3) return t + Math.round(a / 1e3) + 'rb';
    return t + String(Math.round(a));
  }
  function rpr(n, d) { return (n < 0 ? '-' : '') + 'Rp' + ringkas(Math.abs(n), d); }
  function persen(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function hariIni() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); } }
  function bln(b) { return BULAN[+b.slice(5, 7) - 1] + ' ' + b.slice(0, 4); }
  function blnPendek(b) { return BULAN[+b.slice(5, 7) - 1].slice(0, 3); }
  function tgl(s) { return +s.slice(8, 10) + ' ' + bln(s); }
  function tglPendek(s, hari) { if (hari) { if (s === hari) return 'Hari ini'; if (s === L.tambahHari(hari, -1)) return 'Kemarin'; } return +s.slice(8, 10) + ' ' + blnPendek(s) + (hari && s.slice(0, 4) !== hari.slice(0, 4) ? ' ' + s.slice(0, 4) : ''); }
  function namaHari(s) { return HARI[L.nomorHari(s)]; }

  /* ---------- indeks utama ----------
   * Catatan bertanggal setelah hari ini = terjadwal: tampil di riwayat, tetapi belum dihitung ke saldo,
   * laporan, dan Catatan Rutin sampai tanggalnya tiba. */
  function indeks(T, hari) {
    hari = hari || hariIni();
    const x = { hari: hari, utama: 0, pos: {}, target: {}, bulan: {}, hariCatat: {}, hariKeluar: {}, pertama: '', urut: [], danaTarget: 0, tabungan: 0, jadwal: 0 };
    const tambah = function (o, k, n) { o[k] = (o[k] || 0) + n; };
    T.Transaksi.forEach(function (t) {
      x.urut.push(t);
      if (t.tanggal > hari) { x.jadwal++; return; }
      const b = t.tanggal.slice(0, 7), n = t.nominal;
      const m = x.bulan[b] || (x.bulan[b] = { masuk: 0, keluar: 0, nMasuk: 0, nKeluar: 0, sumber: {}, pos: {}, alokasi: {}, delta: {}, cicilan: 0, setor: 0, tarik: 0 });
      if (t.jenis === 'pemasukan') { x.utama += n; m.masuk += n; m.nMasuk++; tambah(m.sumber, t.sumber_id, n); }
      else if (t.jenis === 'pengeluaran') { tambah(x.pos, t.pos_id, -n); m.keluar += n; m.nKeluar++; tambah(m.pos, t.pos_id, n); tambah(m.delta, t.pos_id, -n); tambah(x.hariKeluar, t.tanggal, n); }
      else if (t.jenis === 'alokasi') { x.utama -= n; tambah(x.pos, t.pos_id, n); tambah(m.alokasi, t.pos_id, n); tambah(m.delta, t.pos_id, n); }
      else if (t.jenis === 'cicilan_target') { x.utama -= n; tambah(x.target, t.target_id, n); m.cicilan += n; }
      else if (t.jenis === 'setor_tabungan') { x.utama -= n; x.tabungan += n; m.setor += n; }              // dari uang utama ke Tabungan, bukan pengeluaran
      else if (t.jenis === 'tarik_tabungan') { x.tabungan -= n; m.tarik += n; }                            // Tabungan berkurang, tidak kembali ke uang utama, bukan pengeluaran
      else if (t.jenis === 'saldo_awal') { if (t.pos_id === 'tabungan') x.tabungan += n; else if (t.pos_id) { tambah(x.pos, t.pos_id, n); tambah(m.delta, t.pos_id, n); } else x.utama += n; }
      if (t.jenis === 'pemasukan' || t.jenis === 'pengeluaran' || t.jenis === 'cicilan_target' || t.jenis === 'setor_tabungan' || t.jenis === 'tarik_tabungan') { x.hariCatat[t.tanggal] = 1; if (!x.pertama || t.tanggal < x.pertama) x.pertama = t.tanggal; }
    });
    x.urut.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : a.dibuat < b.dibuat ? 1 : a.dibuat > b.dibuat ? -1 : a.id < b.id ? 1 : -1; });
    T.Target.forEach(function (t) { if (t.status !== 'dipakai') x.danaTarget += x.target[t.id] || 0; });       // dana target yang belum dipakai (terpisah dari Tabungan)
    return x;
  }
  const kosong = { masuk: 0, keluar: 0, nMasuk: 0, nKeluar: 0, sumber: {}, pos: {}, alokasi: {}, delta: {}, cicilan: 0, setor: 0, tarik: 0 };
  function bulan(x, b) { return x.bulan[b] || kosong; }
  function saldoAkhir(x, pos, b) { let n = 0; Object.keys(x.bulan).forEach(function (k) { if (k <= b) n += x.bulan[k].delta[pos] || 0; }); return n; }
  function daftarBulan(x, kini) { let a = kini; Object.keys(x.bulan).forEach(function (b) { if (b < a) a = b; }); const out = []; for (let b = kini; b >= a; b = L.tambahBulan(b, -1)) out.push(b); return out; }

  function posUrut(T) { return Array.from(T.Pos.values()).sort(function (a, b) { return a.urutan - b.urutan; }); }
  /* pos nonaktif tetap terlihat selama toplesnya masih ada isi atau minus */
  function posRak(T, x) { return posUrut(T).filter(function (p) { return p.aktif || (x.pos[p.id] || 0) !== 0; }); }
  function isiToples(saldo, anggaran) { if (saldo <= 0) return 0; return anggaran > 0 ? Math.max(.04, Math.min(1, saldo / anggaran)) : 1; }

  /* ---------- catatan rutin ---------- */
  function rutin(x, b, hari) {
    let n = 0, d = x.hariCatat[hari] ? hari : L.tambahHari(hari, -1); while (x.hariCatat[d]) { n++; d = L.tambahHari(d, -1); }
    const awal = b + '-01', jml = L.hariDalamBulan(b), sel = []; let catat = 0, hemat = 0, lewat = 0;
    for (let i = 0, s = L.senin(awal); i < 42; i++, s = L.tambahHari(s, 1)) {
      if (i % 7 === 0 && s > b + '-' + jml) break;
      const dalam = s.slice(0, 7) === b, lalu = dalam && s <= hari, irit = lalu && x.pertama && s >= x.pertama && !x.hariKeluar[s];
      if (lalu) { lewat++; if (x.hariCatat[s]) catat++; if (irit) hemat++; }
      sel.push({ tgl: s, no: +s.slice(8), dalam: dalam, kini: s === hari, catat: lalu && !!x.hariCatat[s], hemat: !!irit, depan: dalam && s > hari });
    }
    return { beruntun: n, sel: sel, catat: catat, hemat: hemat, lewat: lewat };
  }

  /* ---------- pengeluaran kumulatif: bulan ini vs bulan lalu ---------- */
  function kumulatif(x, b, hari) {
    const lalu = L.tambahBulan(b, -1), seri = function (bl, sampai) { const o = []; let n = 0; for (let i = 1; i <= sampai; i++) { n += x.hariKeluar[bl + '-' + (i < 10 ? '0' : '') + i] || 0; o.push(n); } return o; };
    const akhir = b === hari.slice(0, 7) ? +hari.slice(8) : L.hariDalamBulan(b), ini = seri(b, akhir), dulu = seri(lalu, L.hariDalamBulan(lalu));
    return { bulan: b, lalu: lalu, ini: ini, dulu: dulu, akhir: akhir, selisih: dulu[Math.min(akhir, dulu.length) - 1] - ini[akhir - 1], berjalan: b === hari.slice(0, 7) };
  }

  /* ---------- laporan satu bulan (dipakai layar DAN gambar JPG) ---------- */
  function laporan(T, x, b) {
    const m = bulan(x, b), adaAlokasi = Object.keys(m.alokasi).length > 0;
    const pos = posUrut(T).filter(function (p) { return p.aktif || m.pos[p.id] || m.alokasi[p.id]; }).map(function (p) {
      const anggaran = adaAlokasi ? (m.alokasi[p.id] || 0) : p.anggaran_bulanan, aktual = m.pos[p.id] || 0;
      return { id: p.id, nama: p.nama, warna: p.warna, ikon: p.ikon, anggaran: anggaran, aktual: aktual, selisih: anggaran - aktual, persen: m.keluar ? aktual / m.keluar * 100 : 0 };
    });
    const batang = []; for (let i = 5; i >= 0; i--) { const k = L.tambahBulan(b, -i), y = bulan(x, k); batang.push({ b: k, masuk: y.masuk, keluar: y.keluar }); }
    return {
      bulan: b, masuk: m.masuk, keluar: m.keluar, cicilan: m.cicilan, setor: m.setor, tarik: m.tarik, pos: pos, batang: batang,
      potongan: pos.filter(function (p) { return p.aktual > 0; }).sort(function (a, c) { return c.aktual - a.aktual; }),
      sumber: Object.keys(m.sumber).map(function (id) { const s = T.Sumber.get(id); return { nama: s ? s.nama : 'Sumber dihapus', nominal: m.sumber[id] }; }).sort(function (a, c) { return c.nominal - a.nominal; }),
      rincian: x.urut.filter(function (t) { return t.tanggal.slice(0, 7) === b && t.tanggal <= x.hari && (t.jenis === 'pemasukan' || t.jenis === 'pengeluaran'); }).reverse()
    };
  }

  function sisaBulan(hari, tenggat) { return (+tenggat.slice(0, 4) - +hari.slice(0, 4)) * 12 + (+tenggat.slice(5, 7) - +hari.slice(5, 7)); }
  function goal(T, g) { let n = 0; const s = {}; const tot = L.jumlahPekan(g.tahun); for (let i = 1; i <= tot; i++) { const c = T.GoalsCentang.get(g.id + '|' + i); if (c && c.selesai) { n++; s[i] = 1; } } return { selesai: n, total: tot, pekan: s, persen: persen(n, tot) }; }

  return { BULAN: BULAN, HARI: HARI, rp: rp, ringkas: ringkas, rpr: rpr, persen: persen, hariIni: hariIni, bln: bln, blnPendek: blnPendek, tgl: tgl, tglPendek: tglPendek, namaHari: namaHari, indeks: indeks, bulan: bulan, saldoAkhir: saldoAkhir, daftarBulan: daftarBulan, posUrut: posUrut, posRak: posRak, isiToples: isiToples, rutin: rutin, kumulatif: kumulatif, laporan: laporan, sisaBulan: sisaBulan, goal: goal };
})();
