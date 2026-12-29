/* =====================================================================
 * DOMPET BUNDA — hal-rencana.js: Target Impian & Goals 1 Tahun
 * ===================================================================== */
var Rencana = (function () {
  'use strict';
  const KATA = [[/umroh|umrah|haji|mekah|makkah/i, 'mosque'], [/sekolah|kuliah|kursus|pendidikan|spp|ukt/i, 'school'], [/dapur|kulkas|kompor|oven/i, 'kitchen'], [/rumah|renovasi|kontrakan|tanah/i, 'home'], [/mobil|motor/i, 'directions_car'], [/libur|wisata|jalan|mudik|pesawat/i, 'flight'], [/hp|laptop|gawai/i, 'smartphone'], [/sehat|lahir|operasi|gigi/i, 'medical_services'], [/hadiah|kado|nikah/i, 'redeem']];
  const GOAL = { Ibadah: 'menu_book', Keluarga: 'family_restroom', Kesehatan: 'favorite', Belajar: 'school', Rumah: 'home', 'Diri Sendiri': 'self_improvement', Lainnya: 'flag' };
  return { ikonTarget: function (n) { const k = KATA.filter(function (x) { return x[0].test(n); })[0]; return k ? k[1] : 'savings'; }, ikonGoal: function (k) { return GOAL[k] || 'flag'; } };
})();

/* ---------- Target Impian ---------- */
(function () {
  const W = ['mint', 'kuning', 'biru', 'pink', 'lavender', 'persik'], awal = function () { return { q: '', periode: 'semua', dari: '', sampai: '', target: '', n: 50 }; }; let v = awal();
  function form(a) {
    a = a || {}; const lama = !!a.id;
    return UI.jendela({
      judul: lama ? 'Ubah Target' : 'Tambah Target Baru', sub: 'Tulis impiannya, jumlah yang dibutuhkan, dan kapan ingin tercapai.', kaki: UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) + UI.tombol('Simpan Target', { k: 'utama', i: 'check', kirim: 1 }),
      isi: UI.isian('nama', 'Nama Target', a.nama, { x: ' maxlength="60" data-fokus placeholder="Contoh: Umroh Keluarga"' }) + '<div class="dua">' + UI.isianUang('nominal_target', 'Nominal yang Dibutuhkan', a.nominal_target) + UI.isian('tenggat', 'Tenggat', a.tenggat, { t: 'date' }) + '</div>',
      kirim: function (f, j) { const p = Object.assign({ id: a.id || Toko.idBaru('G') }, f); UI.simpan(j, 'target.simpan', p, { pesan: 'Target tersimpan.', buka: form }); }
    });
  }
  function kartu(t, i, x) {
    const n = x.target[t.id] || 0, p = H.persen(n, t.nominal_target), w = W[i % W.length], sisa = t.nominal_target - n, pakai = t.status === 'dipakai', id = esc(t.id), bl = H.sisaBulan(H.hariIni(), t.tenggat);
    return '<section class="kartu target' + (pakai ? ' usai' : '') + '"><div class="target-k">' + UI.medali(Rencana.ikonTarget(t.nama), w, 'besar') + '<div><h2>' + esc(t.nama) + '</h2><p>Tenggat: ' + H.bln(t.tenggat) + (pakai || sisa <= 0 ? '' : bl > 0 ? ' · ~' + H.rpr(Math.ceil(sisa / bl)) + '/bulan' : ' · lewat tenggat') + '</p></div>' + UI.lencana(pakai ? 'Sudah dipakai' : p + '%', pakai ? 'ungu' : w) + '</div>' + UI.batang(p, w) + '<div class="target-n"><span>Terkumpul <b>' + H.rp(n) + '</b></span><span class="kecil">' + (sisa > 0 ? 'Sisa ' + H.rp(sisa) : 'Tercapai, alhamdulillah') + '</span></div><div class="target-a"><span class="kecil">Target ' + H.rp(t.nominal_target) + '</span><div>' + UI.bulat('edit', 'ubah', id, 'Ubah ' + t.nama) + UI.bulat('delete', 'hapus', id, 'Hapus ' + t.nama, 'merah') + (pakai ? UI.tombol('Batalkan', { k: 'lembut', i: 'undo', a: 'aktifkan', id: t.id }) : (n > 0 ? UI.tombol('Pakai Dana', { k: p >= 100 ? 'utama' : 'lembut', a: 'pakai', id: t.id }) : '') + UI.tombol('Cicil', { k: p >= 100 ? 'lembut' : 'utama', i: 'payments', a: 'cicil', id: t.id })) + '</div></div></section>';
  }
  Router.daftar('target', {
    judul: 'Target Impian', masuk: function () { v.n = 50; },
    gambar: function () {
      const x = Toko.x(), d = Array.from(Toko.T.Target.values()).sort(function (a, b) { return (a.status === 'dipakai') - (b.status === 'dipakai') || (a.tenggat < b.tenggat ? -1 : 1); });
      return UI.kepala('Target Impian', 'Setiap cicilan mengurangi uang utama dan menambah dana target impian.', UI.tombol('Tambah Target Baru', { k: 'utama', i: 'add', a: 'baru' })) + (d.length ? '<div class="dua-k">' + d.map(function (t, i) { return kartu(t, i, x); }).join('') + '</div><section class="kartu"><div class="kartu-k"><h2>Riwayat Cicilan Target</h2>' + UI.lencana('Bisa Diedit') + '</div><div class="saringan" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar() + '</div></section>' : '<section class="kartu">' + UI.kosong('volunteer_activism', 'Belum ada target impian', 'Buat target pertama, misalnya Umroh, lalu cicil sedikit demi sedikit.', UI.tombol('Tambah Target Baru', { k: 'utama', i: 'add', a: 'baru' })) + '</section>');
    },
    bagian: {
      saring: function () { return UI.cari(v.q, 'Cari cicilan') + UI.saring('target', 'Target', [['', 'Semua target']].concat(Array.from(Toko.T.Target.values()).map(function (t) { return [t.id, t.nama]; })), v.target) + Saring.periode(v) + Saring.reset(); },
      daftar: function () { const kata = Saring.kata(v.q), d = Toko.x().urut.filter(function (t) { return t.jenis === 'cicilan_target' && (!v.target || t.target_id === v.target) && Saring.cocok(v, t.tanggal) && kata(t.keterangan + ' ' + Trans.info(t).n + ' ' + t.nominal); }); return d.length ? '<ul class="daftar">' + d.slice(0, v.n).map(function (t) { return Trans.baris(t, { plus: true, judulTarget: true, sub: function () { return H.tgl(t.tanggal) + ' · Dari Uang Utama'; } }); }).join('') + '</ul>' + (d.length > v.n ? '<div class="lagi">' + UI.tombol('Tampilkan lagi', { k: 'lembut', a: 'lagi' }) + '</div>' : '') : UI.kosong('payments', 'Belum ada cicilan', 'Cicilan yang cocok dengan filter akan tampil di sini.'); }
    },
    saring: function (k, n) { v[k] = n; if (k === 'periode') Router.bagian('saring'); Router.bagian('daftar'); },
    aksi: {
      baru: function () { form(); }, ubah: function (t) { form(Toko.T.Target.get(t.dataset.id)); }, cicil: function (t) { Trans.form({ jenis: 'cicilan_target', target_id: t.dataset.id }); }, lagi: function () { v.n += 100; Router.bagian('daftar'); }, reset: function () { v = awal(); Router.bagian('saring'); Router.bagian('daftar'); },
      pakai: function (t) { const r = Toko.T.Target.get(t.dataset.id), n = Toko.x().target[r.id] || 0; UI.tanya({ judul: 'Pakai Dana Target?', i: 'redeem', aman: 1, ya: 'Ya, Sudah Dipakai', pesan: 'Dana ' + r.nama + ' ' + H.rp(n) + ' keluar dari Tabungan dan tidak dihitung sebagai pengeluaran. Riwayat cicilannya tetap ada, dan ini bisa dibatalkan.' }).then(function (y) { if (y) UI.langsung('target.status', { id: r.id, status: 'dipakai' }, 'Alhamdulillah, dana target sudah dipakai.'); }); },
      aktifkan: function (t) { UI.langsung('target.status', { id: t.dataset.id, status: 'aktif' }, 'Dana target kembali ke Tabungan.'); },
      hapus: function (t) { const r = Toko.T.Target.get(t.dataset.id), n = Toko.x().target[r.id] || 0; UI.tanya({ judul: 'Hapus Target Ini?', pesan: '"' + r.nama + '" beserta riwayat cicilannya akan dihapus.' + (n ? ' Dana ' + H.rp(n) + ' kembali ke uang utama.' : '') }).then(function (y) { if (y) UI.langsung('target.hapus', { id: r.id }, 'Target dihapus.'); }); }
    }
  });
})();

/* ---------- Goals 1 Tahun ---------- */
(function () {
  const W = ['biru', 'pink', 'mint', 'kuning', 'lavender', 'persik']; let v = { tahun: 0, kategori: '', q: '' }, buka = {};
  function form(a) {
    a = a || {}; const lama = !!a.id;
    return UI.jendela({
      judul: lama ? 'Ubah Goal' : 'Tambah Goal Baru', sub: 'Kebiasaan baik yang dicentang sekali tiap pekan.', kaki: UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) + UI.tombol('Simpan Goal', { k: 'utama', i: 'check', kirim: 1 }),
      isi: UI.isian('nama', 'Nama Goal', a.nama, { x: ' maxlength="80" data-fokus placeholder="Contoh: Khatam Al-Qur\'an 2x Setahun"' }) + '<div class="dua">' + UI.pilihan('kategori', 'Kategori', LOGIKA.KATEGORI.map(function (k) { return [k, k]; }), a.kategori || 'Ibadah') + UI.isian('tahun', 'Tahun', a.tahun || v.tahun, { t: 'number', x: ' min="2020" max="2100" inputmode="numeric"' }) + '</div>' + (lama ? UI.pilihan('status', 'Status', [['aktif', 'Sedang berjalan'], ['tercapai', 'Sudah tercapai']], a.status) : ''),
      kirim: function (f, j) { if (UI.simpan(j, 'goals.simpan', Object.assign({ id: a.id || Toko.idBaru('L') }, f), { pesan: 'Goal tersimpan.', buka: form })) { v.tahun = +f.tahun; Router.gambar(); } }
    });
  }
  Router.daftar('goals', {
    judul: 'Goals 1 Tahun', masuk: function () { if (!v.tahun) v.tahun = LOGIKA.pekan(H.hariIni()).tahun; },
    gambar: function () {
      const kini = LOGIKA.pekan(H.hariIni()), th = {}; th[kini.tahun] = th[kini.tahun + 1] = 1; Toko.T.Goals.forEach(function (g) { th[g.tahun] = 1; });
      return UI.kepala('Goals 1 Tahun (' + v.tahun + ')', 'Kebiasaan baik non-uang yang Bunda jaga setiap pekan.', UI.tombol('Tambah Goal Baru', { k: 'utama', i: 'add', a: 'baru' })) + (Toko.T.Goals.size ? '<div class="saringan lepas" data-bagian="saring">' + UI.cari(v.q, 'Cari goal') + UI.saring('tahun', 'Tahun', Object.keys(th).sort().reverse().map(function (y) { return [y, 'Tahun ' + y]; }), v.tahun, 'calendar_month') + UI.saring('kategori', 'Kategori', [['', 'Semua kategori']].concat(LOGIKA.KATEGORI.map(function (k) { return [k, k]; })), v.kategori) + Saring.reset() + '</div>' : '') + '<div data-bagian="daftar" class="susun">' + this.bagian.daftar() + '</div>';
    },
    bagian: {
      daftar: function () {
        const kini = LOGIKA.pekan(H.hariIni()), kata = Saring.kata(v.q), d = Array.from(Toko.T.Goals.values()).filter(function (g) { return g.tahun === v.tahun && (!v.kategori || g.kategori === v.kategori) && kata(g.nama + ' ' + g.kategori); });
        if (!d.length) return '<section class="kartu">' + UI.kosong('flag', Toko.T.Goals.size ? 'Tidak ada goal yang cocok' : 'Belum ada goal', 'Tulis kebiasaan yang ingin Bunda jaga sepanjang ' + v.tahun + '.', UI.tombol('Tambah Goal Baru', { k: 'utama', i: 'add', a: 'baru' })) + '</section>';
        return d.map(function (g, i) {
          const r = H.goal(Toko.T, g), w = W[i % W.length], sampai = g.tahun < kini.tahun ? r.total : g.tahun > kini.tahun ? 0 : kini.pekan, semua = buka[g.id], a = semua ? 1 : Math.max(1, Math.min(sampai, r.total) - 7), z = semua ? r.total : Math.max(8, Math.min(sampai, r.total)); let s = '';
          for (let p = a; p <= z; p++) { const y = !!r.pekan[p], depan = p > sampai; s += '<button type="button" class="pekan' + (y ? ' ya' : '') + (p === sampai && g.tahun === kini.tahun ? ' kini' : '') + '" data-a="centangGoal" data-id="' + esc(g.id) + '" data-m="' + p + '" aria-pressed="' + y + '" aria-label="Pekan ' + p + '"' + (depan ? ' disabled' : '') + '><span>P' + p + '</span><i>' + (y ? ik('check') : '') + '</i></button>'; }
          return '<section class="kartu goal"><div class="target-k">' + UI.medali(Rencana.ikonGoal(g.kategori), w, 'besar') + '<div><h2>' + esc(g.nama) + '</h2><p>Kategori: ' + esc(g.kategori) + ' · ' + r.selesai + ' dari ' + r.total + ' pekan selesai' + (g.status === 'tercapai' ? ' · Sudah tercapai' : '') + '</p></div>' + UI.lencana(r.persen + '%', w) + UI.bulat('edit', 'ubah', g.id, 'Ubah ' + g.nama) + UI.bulat('delete', 'hapus', g.id, 'Hapus ' + g.nama, 'merah') + '</div>' + UI.batang(r.persen, w) + '<div class="pekan-j"><span>' + (semua ? 'Semua pekan' : 'Centang 8 Pekan Terakhir (P' + a + ' – P' + z + ')') + '</span>' + UI.tombol(semua ? 'Ringkas' : 'Semua pekan', { k: 'polos kecil', a: 'bukaPekan', id: g.id }) + '</div><div class="pekan-g' + (semua ? ' semua' : '') + '">' + s + '</div></section>';
        }).join('');
      }
    },
    saring: function (k, n) { v[k] = k === 'tahun' ? +n : n; if (k === 'tahun') Router.gambar(); else Router.bagian('daftar'); },
    aksi: {
      baru: function () { form(); }, ubah: function (t) { form(Toko.T.Goals.get(t.dataset.id)); }, bukaPekan: function (t) { buka[t.dataset.id] = !buka[t.dataset.id]; Router.bagian('daftar'); }, reset: function () { v = { tahun: LOGIKA.pekan(H.hariIni()).tahun, kategori: '', q: '' }; Router.gambar(); },
      hapus: function (t) { const g = Toko.T.Goals.get(t.dataset.id); UI.tanya({ judul: 'Hapus Goal Ini?', pesan: '"' + g.nama + '" beserta semua centangnya akan dihapus.' }).then(function (y) { if (y) UI.langsung('goals.hapus', { id: g.id }, 'Goal dihapus.'); }); }
    }
  });
})();
