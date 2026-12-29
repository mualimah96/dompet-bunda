/* =====================================================================
 * DOMPET BUNDA — Logika (aturan uang, dipakai BERSAMA oleh server & layar)
 * Isi Logika.gs dan js/logika.js SAMA PERSIS. Jangan diubah sepihak.
 * Murni: tidak memanggil Sheets, Drive, atau internet. Semua data lewat `db`:
 *   db.semua(tab) · db.ambil(tab, kunci) · db.taruh(tab, baris) · db.hapus(tab, kunci) · db.buang(file_id)
 * Setiap aksi memeriksa isian DULU, baru mengubah data, dan aman diulang.
 * ===================================================================== */
var LOGIKA = (function () {
  'use strict';

  /* ---------- 1. Skema database (nama tab & kolom sesuai PRD) ---------- */
  const SKEMA = {
    Pos: ['id', 'nama', 'anggaran_bulanan', 'warna', 'ikon', 'urutan', 'aktif'],
    Sumber: ['id', 'nama'],
    Transaksi: ['id', 'tanggal', 'jenis', 'sumber_id', 'pos_id', 'target_id', 'nominal', 'keterangan', 'file_id', 'dibuat', 'diubah'],
    Target: ['id', 'nama', 'nominal_target', 'tenggat', 'status'],
    Goals: ['id', 'tahun', 'nama', 'kategori', 'status'],
    GoalsCentang: ['goal_id', 'minggu', 'selesai'],
    Menu: ['id', 'tanggal', 'waktu_makan', 'nama_menu'],
    Belanja: ['id', 'minggu', 'barang', 'jumlah', 'perkiraan_harga', 'harga_asli', 'dibeli', 'transaksi_id'],
    Catatan: ['id', 'tanggal', 'judul', 'isi'],
    Pengaturan: ['kunci', 'nilai']
  };
  const ANGKA = { anggaran_bulanan: 1, urutan: 1, nominal: 1, nominal_target: 1, tahun: 1, perkiraan_harga: 1, harga_asli: 1 };
  const YATIDAK = { aktif: 1, selesai: 1, dibeli: 1 };
  const TANGGAL = { tanggal: 1, tenggat: 1 };
  function kunciBaris(tab, r) {
    if (tab === 'GoalsCentang') return r.goal_id + '|' + r.minggu;
    return tab === 'Pengaturan' ? r.kunci : r.id;
  }

  const WARNA = ['pink', 'kuning', 'biru', 'mint', 'lavender', 'persik', 'toska', 'anggrek'];
  const IKON = ['school', 'child_care', 'shopping_basket', 'family_restroom', 'diversity_3', 'umbrella', 'spa', 'account_balance', 'home', 'bolt', 'directions_car', 'medical_services', 'mosque', 'redeem', 'checkroom', 'pets', 'smartphone', 'savings'];
  const KATEGORI = ['Ibadah', 'Keluarga', 'Kesehatan', 'Belajar', 'Rumah', 'Diri Sendiri', 'Lainnya'];
  const WAKTU = ['pagi', 'siang', 'malam'];

  /* ---------- 2. Data awal (dipakai saat penyiapan) ---------- */
  const AWAL = {
    Pos: [
      ['kuliah', 'Kuliah', 'biru', 'school'], ['anak', 'Anak', 'pink', 'child_care'], ['belanja', 'Belanja', 'mint', 'shopping_basket'],
      ['orang-tua', 'Orang Tua', 'kuning', 'family_restroom'], ['adik', 'Adik', 'lavender', 'diversity_3'], ['tak-terduga', 'Tak Terduga', 'persik', 'umbrella'],
      ['pribadi', 'Pengeluaran Pribadi', 'anggrek', 'spa']
    ].map(function (p, i) { return { id: p[0], nama: p[1], anggaran_bulanan: 0, warna: p[2], ikon: p[3], urutan: i + 1, aktif: true }; }),
    Sumber: [{ id: 'gaji', nama: 'Gaji' }, { id: 'hadiah', nama: 'Hadiah' }, { id: 'suami', nama: 'Dari Suami' }]
  };

  /* ---------- 3. Tanggal (teks YYYY-MM-DD, tanpa urusan zona waktu) ---------- */
  const dua = function (n) { return (n < 10 ? '0' : '') + n; };
  function keHari(s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); }
  function dariHari(ms) { const d = new Date(ms); return d.getUTCFullYear() + '-' + dua(d.getUTCMonth() + 1) + '-' + dua(d.getUTCDate()); }
  function tambahHari(s, n) { return dariHari(keHari(s) + n * 864e5); }
  function tambahBulan(b, n) { const t = +b.slice(0, 4) * 12 + (+b.slice(5, 7) - 1) + n; return Math.floor(t / 12) + '-' + dua(t % 12 + 1); }
  function hariDalamBulan(b) { return new Date(Date.UTC(+b.slice(0, 4), +b.slice(5, 7), 0)).getUTCDate(); }
  function nomorHari(s) { return (new Date(keHari(s)).getUTCDay() + 6) % 7; }                 // Senin = 0 … Minggu = 6
  function senin(s) { return tambahHari(s, -nomorHari(s)); }                                     // dipakai kalender Catatan Rutin
  /* Pekan belanja, menu, dan Goals: Minggu–Sabtu. Pekan 1 dimulai hari Minggu pertama di bulan Januari,
   * jadi setiap pekan ikut tahun hari Minggunya (27 Des 2026 – 2 Jan 2027 = pekan terakhir 2026). */
  function awalPekan(s) { return tambahHari(s, -new Date(keHari(s)).getUTCDay()); }
  function mingguPertama(th) { const s = th + '-01-01'; return tambahHari(s, (7 - new Date(keHari(s)).getUTCDay()) % 7); }
  function pekan(s) { const a = awalPekan(s), th = +a.slice(0, 4); return { tahun: th, pekan: Math.round((keHari(a) - keHari(mingguPertama(th))) / 6048e5) + 1 }; }
  function jumlahPekan(th) { return Math.round((keHari(mingguPertama(th + 1)) - keHari(mingguPertama(th))) / 6048e5); }   // 52 atau 53
  function batasDepan(hari) { const s = (+hari.slice(0, 4) + 1) + hari.slice(4); return tanggalBenar(s) ? s : s.slice(0, 8) + '28'; }   // catatan boleh terjadwal sampai 1 tahun ke depan
  function tanggalBenar(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && dariHari(keHari(s)) === s; }
  function bulanBenar(s) { return typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s); }

  /* ---------- 4. Pemeriksa isian ---------- */
  const MAKS = 1e12;
  function galat(pesan, kolom, kode) { const e = new Error(pesan); e.code = kode || 'VALIDATION'; if (kolom) { e.fields = {}; e.fields[kolom] = pesan; } return e; }
  function rp(n) { return (n < 0 ? '-' : '') + 'Rp' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function idSah(v) { v = String(v || ''); if (!/^[A-Za-z0-9_-]{1,60}$/.test(v)) throw galat('ID data tidak valid.'); return v; }
  function teks(v, kolom, label, o) {
    v = String(v === null || v === undefined ? '' : v).replace(/\r\n?/g, '\n').trim();
    if (!v && o.wajib) throw galat(o.pesan || label + ' wajib diisi.', kolom);
    if (v.length > o.maks) throw galat(label + ' maksimal ' + o.maks + ' huruf.', kolom);
    return v;
  }
  function uang(v, kolom, label, o) {
    o = o || {};
    const n = typeof v === 'number' ? v : Number(v === '' || v === null || v === undefined ? NaN : v);
    if (!isFinite(n)) throw galat(label + ' wajib diisi angka.', kolom);
    const b = Math.round(n), min = o.min === undefined ? 1 : o.min;
    if (b < min) throw galat(min === 1 ? label + ' harus lebih dari Rp0.' : label + ' tidak boleh kurang dari ' + rp(min) + '.', kolom);
    if (b > MAKS) throw galat(label + ' terlalu besar.', kolom);
    return b;
  }
  function tgl(v, kolom, label, sampai) {
    if (!tanggalBenar(v) || v < '2000-01-01' || v > '2100-12-31') throw galat(label + ' tidak valid.', kolom);
    if (sampai && v > sampai) throw galat(label + ' paling jauh 1 tahun dari hari ini.', kolom);
    return v;
  }
  function pilih(v, daftar, kolom, label) { if (daftar.indexOf(v) < 0) throw galat(label + ' tidak dikenal.', kolom); return v; }
  function ada(db, tab, id, kolom, label) { const r = id ? db.ambil(tab, String(id)) : null; if (!r) throw galat(label + ' tidak ditemukan. Mungkin sudah dihapus.', kolom); return r; }
  function namaUnik(db, tab, id, nama, label) {
    const n = nama.toLowerCase();
    if (db.semua(tab).some(function (r) { return r.id !== id && String(r.nama).toLowerCase() === n; })) throw galat(label + ' "' + nama + '" sudah ada.', 'nama');
  }
  function salin(r, ubah) { return Object.assign({}, r, ubah); }

  /* ---------- 5. Alokasi bulanan ---------- */
  function buatAlokasi(db, bulan, c) {
    let n = 0;
    db.semua('Pos').forEach(function (p) {
      if (!p.aktif || !(p.anggaran_bulanan > 0)) return;
      const id = 'AL-' + bulan + '-' + p.id;                                                    // ID tetap: mustahil dobel untuk bulan & pos yang sama
      if (db.ambil('Transaksi', id)) return;
      db.taruh('Transaksi', { id: id, tanggal: bulan + '-01', jenis: 'alokasi', sumber_id: '', pos_id: p.id, target_id: '', nominal: p.anggaran_bulanan, keterangan: 'Alokasi bulanan', file_id: '', dibuat: c.kini, diubah: '' });
      n++;
    });
    return n;
  }
  /* Dipanggil server (pemicu tanggal 1 & saat aplikasi dibuka). Bulan yang terlewat ikut dijalankan, masing-masing sekali. */
  function perluAlokasi(db, c) { const m = db.ambil('Pengaturan', 'alokasi_terakhir'); return !m || !bulanBenar(String(m.nilai).slice(0, 7)) || String(m.nilai).slice(0, 7) < c.hari.slice(0, 7); }
  function alokasiOtomatis(db, c) {
    const kini = c.hari.slice(0, 7), m = db.ambil('Pengaturan', 'alokasi_terakhir'), akhir = m ? String(m.nilai).slice(0, 7) : '';
    let n = 0;
    if (bulanBenar(akhir)) for (let b = tambahBulan(akhir, 1); b <= kini; b = tambahBulan(b, 1)) n += buatAlokasi(db, b, c);
    if (akhir !== kini && !(akhir > kini)) db.taruh('Pengaturan', { kunci: 'alokasi_terakhir', nilai: kini });
    return n;
  }

  /* ---------- 5b. Penyesuaian data versi 1.1 (dijalankan server sekali, saat aplikasi pertama dibuka) ----------
   * · Tabungan bukan toples lagi: isi toples Tabungan jadi setoran, pengeluarannya jadi penarikan, saldo awalnya tetap.
   * · Pekan Senin–Minggu → Minggu–Sabtu: daftar belanja mundur sehari, centang Goals pindah ke pekan yang memuat hari Seninnya. */
  const VERSI_DATA = 2;
  function perluMigrasi(db) { const m = db.ambil('Pengaturan', 'versi_data'); return !(Number(m && m.nilai) >= VERSI_DATA); }
  function migrasiData(db) {
    if (!perluMigrasi(db)) return 0;
    let n = 0;
    db.semua('Transaksi').forEach(function (t) {
      if (t.pos_id !== 'tabungan') return;
      if (t.jenis === 'alokasi') { db.taruh('Transaksi', salin(t, { jenis: 'setor_tabungan', pos_id: '', keterangan: t.keterangan === 'Alokasi bulanan' ? 'Setoran tabungan' : t.keterangan })); n++; }
      else if (t.jenis === 'pengeluaran') { db.taruh('Transaksi', salin(t, { jenis: 'tarik_tabungan', pos_id: '' })); n++; }
    });
    if (db.ambil('Pos', 'tabungan')) { db.hapus('Pos', 'tabungan'); n++; }
    db.semua('Belanja').forEach(function (b) { if (tanggalBenar(b.minggu) && nomorHari(b.minggu) === 0) { db.taruh('Belanja', salin(b, { minggu: tambahHari(b.minggu, -1) })); n++; } });
    const centang = db.semua('GoalsCentang').slice();
    centang.forEach(function (x) { db.hapus('GoalsCentang', kunciBaris('GoalsCentang', x)); });
    centang.forEach(function (x) {
      const g = db.ambil('Goals', x.goal_id), m = Number(x.minggu); if (!g || !(m >= 1)) return;
      const p = pekan(tambahHari(senin(g.tahun + '-01-04'), 7 * (m - 1)));                         // hari Senin pekan lama (pekan ISO)
      if (p.tahun === g.tahun) db.taruh('GoalsCentang', { goal_id: g.id, minggu: String(p.pekan), selesai: x.selesai });
    });
    n += centang.length;
    db.taruh('Pengaturan', { kunci: 'versi_data', nilai: String(VERSI_DATA) });
    return n;
  }

  /* ---------- 6. Belanja → pengeluaran (satu barang = satu catatan) ---------- */
  const ketBelanja = function (b) { return 'Belanja: ' + b.barang + (b.jumlah ? ' (' + b.jumlah + ')' : ''); };
  function selaraskanBelanja(db, b, c, tanggal) {
    const id = 'BL-' + b.id, lama = db.ambil('Transaksi', id);
    if (b.dibeli && b.harga_asli > 0) {
      db.taruh('Transaksi', { id: id, tanggal: lama ? lama.tanggal : (tanggal || c.hari), jenis: 'pengeluaran', sumber_id: '', pos_id: 'belanja', target_id: '', nominal: b.harga_asli, keterangan: ketBelanja(b), file_id: '', dibuat: lama ? lama.dibuat : c.kini, diubah: lama ? c.kini : '' });
      b = salin(b, { transaksi_id: id });
    } else { if (lama) db.hapus('Transaksi', id); b = salin(b, { transaksi_id: '' }); }
    db.taruh('Belanja', b);
  }

  /* ---------- 7. Daftar aksi tulis ---------- */
  const AKSI = {
    'transaksi.simpan': function (db, p, c) {
      const id = idSah(p.id), lama = db.ambil('Transaksi', id), belanja = id.indexOf('BL-') === 0;
      let jenis = lama ? lama.jenis : pilih(p.jenis, ['pemasukan', 'pengeluaran', 'alokasi', 'cicilan_target', 'setor_tabungan', 'tarik_tabungan'], 'jenis', 'Jenis transaksi');
      if (!lama && /^(AL|BL|SA)-/.test(id)) throw galat('Catatan ini sudah dihapus.');
      if (lama && p.jenis && p.jenis !== jenis) {
        const tukar = ['pemasukan', 'pengeluaran'];
        if (belanja || tukar.indexOf(jenis) < 0 || tukar.indexOf(p.jenis) < 0) throw galat('Jenis catatan ini tidak bisa diubah.', 'jenis');
        jenis = p.jenis;
      }
      const wajibKet = jenis === 'pemasukan' || jenis === 'pengeluaran';
      const r = {
        id: id, tanggal: tgl(p.tanggal, 'tanggal', 'Tanggal', batasDepan(c.hari)), jenis: jenis, sumber_id: '', pos_id: '', target_id: '',
        nominal: uang(p.nominal, 'nominal', 'Nominal', jenis === 'saldo_awal' ? { min: -MAKS } : null),
        keterangan: teks(p.keterangan, 'keterangan', 'Keterangan', { wajib: wajibKet, maks: 200, pesan: 'Keterangan wajib diisi agar mudah dicari nanti ya, Bunda.' }),
        file_id: lama ? lama.file_id : '', dibuat: lama ? lama.dibuat : c.kini, diubah: lama ? c.kini : ''
      };
      if (jenis === 'pemasukan') r.sumber_id = ada(db, 'Sumber', p.sumber_id, 'sumber_id', 'Sumber').id;
      if (jenis === 'pengeluaran' || jenis === 'alokasi') r.pos_id = ada(db, 'Pos', p.pos_id, 'pos_id', 'Pos toples').id;
      if (belanja && r.pos_id !== 'belanja') throw galat('Catatan dari daftar belanja selalu memakai pos Belanja.', 'pos_id');
      if (jenis === 'cicilan_target') {
        const t = ada(db, 'Target', p.target_id, 'target_id', 'Target'); r.target_id = t.id;
        if (t.status === 'dipakai' && !(lama && lama.target_id === t.id)) throw galat('Dana target ini sudah dipakai. Aktifkan lagi dulu untuk mencicil.', 'target_id');
      }
      if (jenis === 'saldo_awal') r.pos_id = lama.pos_id;
      /* bukti hanya untuk pos Kuliah; file_baru diisi server setelah unggahan berhasil */
      const bolehBukti = jenis === 'pengeluaran' && r.pos_id === 'kuliah';
      const fileLama = r.file_id;
      if (!bolehBukti || p.hapus_file) r.file_id = '';
      if (bolehBukti && p.file_baru) r.file_id = String(p.file_baru);
      if (fileLama && fileLama !== r.file_id) db.buang(fileLama);
      db.taruh('Transaksi', r);
      if (belanja) { const b = db.ambil('Belanja', id.slice(3)); if (b) db.taruh('Belanja', salin(b, { harga_asli: r.nominal })); }
    },
    'transaksi.hapus': function (db, p) {
      const id = idSah(p.id), r = db.ambil('Transaksi', id); if (!r) return;
      if (r.file_id) db.buang(r.file_id);
      db.hapus('Transaksi', id);
      if (id.indexOf('BL-') === 0) { const b = db.ambil('Belanja', id.slice(3)); if (b) db.taruh('Belanja', salin(b, { dibeli: false, transaksi_id: '' })); }
    },
    'alokasi.bulanIni': function (db, p, c) {
      const b = c.hari.slice(0, 7), awalan = 'AL-' + b + '-';
      if (db.semua('Transaksi').some(function (t) { return t.id.indexOf(awalan) === 0; })) throw galat('Alokasi bulan ini sudah dijalankan.');
      if (!db.semua('Pos').some(function (x) { return x.aktif && x.anggaran_bulanan > 0; })) throw galat('Isi dulu anggaran bulanan minimal satu pos.');
      buatAlokasi(db, b, c);
      const m = db.ambil('Pengaturan', 'alokasi_terakhir'); if (!m || m.nilai < b) db.taruh('Pengaturan', { kunci: 'alokasi_terakhir', nilai: b });
    },

    'pos.simpan': function (db, p) {
      const id = idSah(p.id), lama = db.ambil('Pos', id), nama = teks(p.nama, 'nama', 'Nama pos', { wajib: true, maks: 30 });
      namaUnik(db, 'Pos', id, nama, 'Pos');
      const aktif = p.aktif !== false;
      if (id === 'tabungan') throw galat('ID data tidak valid.');                                 // "tabungan" dipakai saldo Tabungan, bukan toples
      if (!aktif && id === 'belanja') throw galat('Pos ' + (lama ? lama.nama : nama) + ' dipakai fitur daftar belanja, jadi tidak bisa dinonaktifkan.', 'aktif');
      db.taruh('Pos', {
        id: id, nama: nama, anggaran_bulanan: uang(p.anggaran_bulanan, 'anggaran_bulanan', 'Anggaran', { min: 0 }),
        warna: pilih(p.warna, WARNA, 'warna', 'Warna'), ikon: pilih(p.ikon, IKON, 'ikon', 'Ikon'),
        urutan: lama ? lama.urutan : db.semua('Pos').reduce(function (m, x) { return Math.max(m, x.urutan || 0); }, 0) + 1, aktif: aktif
      });
    },
    'pos.anggaran': function (db, p) {
      const isi = p.isi || {}, baru = Object.keys(isi).map(function (id) { return salin(ada(db, 'Pos', id, null, 'Pos'), { anggaran_bulanan: uang(isi[id], 'anggaran_' + id, 'Anggaran', { min: 0 }) }); });
      baru.forEach(function (r) { db.taruh('Pos', r); });
    },
    'pos.urut': function (db, p) {
      (p.ids || []).slice(0, 200).forEach(function (id, i) { const r = db.ambil('Pos', String(id)); if (r && r.urutan !== i + 1) db.taruh('Pos', salin(r, { urutan: i + 1 })); });
    },

    'sumber.simpan': function (db, p) {
      const id = idSah(p.id), nama = teks(p.nama, 'nama', 'Nama sumber', { wajib: true, maks: 40 });
      namaUnik(db, 'Sumber', id, nama, 'Sumber'); db.taruh('Sumber', { id: id, nama: nama });
    },
    'sumber.hapus': function (db, p) {
      const id = idSah(p.id), n = db.semua('Transaksi').filter(function (t) { return t.sumber_id === id; }).length;
      if (n) throw galat('Sumber ini dipakai di ' + n + ' catatan, jadi tidak bisa dihapus. Ganti namanya saja.');
      db.hapus('Sumber', id);
    },

    'target.simpan': function (db, p) {
      const id = idSah(p.id), lama = db.ambil('Target', id);
      db.taruh('Target', {
        id: id, nama: teks(p.nama, 'nama', 'Nama target', { wajib: true, maks: 60 }), nominal_target: uang(p.nominal_target, 'nominal_target', 'Nominal target'),
        tenggat: tgl(p.tenggat, 'tenggat', 'Tenggat'), status: lama ? lama.status : 'aktif'
      });
    },
    'target.status': function (db, p) { const r = ada(db, 'Target', p.id, null, 'Target'); db.taruh('Target', salin(r, { status: pilih(p.status, ['aktif', 'dipakai'], 'status', 'Status') })); },
    'target.hapus': function (db, p) {                                                           // cicilannya ikut dihapus → dananya kembali ke uang utama
      const id = idSah(p.id); if (!db.ambil('Target', id)) return;
      db.semua('Transaksi').filter(function (t) { return t.target_id === id; }).forEach(function (t) { db.hapus('Transaksi', t.id); });
      db.hapus('Target', id);
    },

    'goals.simpan': function (db, p) {
      const id = idSah(p.id), th = Number(p.tahun); if (!(th >= 2000 && th <= 2100 && th % 1 === 0)) throw galat('Tahun tidak valid.', 'tahun');
      db.taruh('Goals', { id: id, tahun: th, nama: teks(p.nama, 'nama', 'Nama goal', { wajib: true, maks: 80 }), kategori: pilih(p.kategori, KATEGORI, 'kategori', 'Kategori'), status: pilih(p.status || 'aktif', ['aktif', 'tercapai'], 'status', 'Status') });
    },
    'goals.hapus': function (db, p) {
      const id = idSah(p.id);
      db.semua('GoalsCentang').filter(function (x) { return x.goal_id === id; }).forEach(function (x) { db.hapus('GoalsCentang', kunciBaris('GoalsCentang', x)); });
      db.hapus('Goals', id);
    },
    'goals.centang': function (db, p, c) {
      const g = ada(db, 'Goals', p.goal_id, null, 'Goal'), m = Number(p.minggu), kini = pekan(c.hari);
      if (!(m >= 1 && m <= jumlahPekan(g.tahun) && m % 1 === 0)) throw galat('Pekan tidak valid.');
      if (p.selesai && (g.tahun > kini.tahun || (g.tahun === kini.tahun && m > kini.pekan))) throw galat('Pekan itu belum tiba, Bunda.');
      db.taruh('GoalsCentang', { goal_id: g.id, minggu: String(m), selesai: !!p.selesai });
    },

    'menu.hari': function (db, p) {
      const t = tgl(p.tanggal, 'tanggal', 'Tanggal'), isi = p.isi || {};
      const nilai = WAKTU.map(function (w) { return teks(isi[w], w, 'Menu ' + w, { maks: 80 }); });
      WAKTU.forEach(function (w, i) { const id = t + '-' + w; if (nilai[i]) db.taruh('Menu', { id: id, tanggal: t, waktu_makan: w, nama_menu: nilai[i] }); else if (db.ambil('Menu', id)) db.hapus('Menu', id); });
    },
    'menu.salin': function (db, p) {                                                             // hanya mengisi yang masih kosong
      const ke = tgl(p.ke, 'ke', 'Pekan'); if (awalPekan(ke) !== ke) throw galat('Pekan tidak valid.');
      const dari = tambahHari(ke, -7), akhir = tambahHari(ke, -1), asal = db.semua('Menu').filter(function (m) { return m.tanggal >= dari && m.tanggal <= akhir; });
      if (!asal.length) throw galat('Menu pekan lalu masih kosong.');
      asal.forEach(function (m) { const t = tambahHari(m.tanggal, 7), id = t + '-' + m.waktu_makan; if (!db.ambil('Menu', id)) db.taruh('Menu', { id: id, tanggal: t, waktu_makan: m.waktu_makan, nama_menu: m.nama_menu }); });
    },

    'belanja.simpan': function (db, p, c) {
      const id = idSah(p.id), lama = db.ambil('Belanja', id), minggu = tgl(p.minggu, 'minggu', 'Pekan'); if (awalPekan(minggu) !== minggu) throw galat('Pekan tidak valid.');
      const b = {
        id: id, minggu: minggu, barang: teks(p.barang, 'barang', 'Nama barang', { wajib: true, maks: 80 }), jumlah: teks(p.jumlah, 'jumlah', 'Jumlah', { maks: 40 }),
        perkiraan_harga: uang(p.perkiraan_harga === '' || p.perkiraan_harga === undefined ? 0 : p.perkiraan_harga, 'perkiraan_harga', 'Perkiraan harga', { min: 0 }),
        harga_asli: lama ? lama.harga_asli : 0, dibeli: lama ? lama.dibeli : false, transaksi_id: lama ? lama.transaksi_id : ''
      };
      if (lama && lama.dibeli) selaraskanBelanja(db, b, c); else db.taruh('Belanja', b);
    },
    'belanja.beli': function (db, p, c) {
      const b = ada(db, 'Belanja', p.id, null, 'Barang');
      const harga = p.harga_asli === '' || p.harga_asli === undefined || p.harga_asli === null ? 0 : uang(p.harga_asli, 'harga_asli', 'Harga asli', { min: 0 });
      selaraskanBelanja(db, salin(b, { dibeli: !!p.dibeli, harga_asli: harga }), c, p.tanggal ? tgl(p.tanggal, 'tanggal', 'Tanggal', batasDepan(c.hari)) : '');
    },
    'belanja.hapus': function (db, p) {
      const id = idSah(p.id); if (db.ambil('Transaksi', 'BL-' + id)) db.hapus('Transaksi', 'BL-' + id); db.hapus('Belanja', id);
    },

    'catatan.simpan': function (db, p) {
      const id = idSah(p.id), t = tgl(p.tanggal, 'tanggal', 'Tanggal'), judul = teks(p.judul, 'judul', 'Judul', { wajib: true, maks: 120 }), isi = teks(p.isi, 'isi', 'Isi catatan', { maks: 10000 });
      db.taruh('Catatan', { id: id, tanggal: t, judul: judul, isi: isi });
    },
    'catatan.hapus': function (db, p) { db.hapus('Catatan', idSah(p.id)); },

    'pengaturan.simpan': function (db, p) {
      pilih(p.kunci, ['nama_bunda'], 'kunci', 'Pengaturan'); db.taruh('Pengaturan', { kunci: p.kunci, nilai: teks(p.nilai, 'nilai', 'Nama panggilan', { wajib: true, maks: 40 }) });
    },
    'saldo.simpan': function (db, p, c) {
      const isi = p.isi || {}, baru = [];
      Object.keys(isi).forEach(function (k) {
        const pos = k === 'utama' ? '' : k === 'tabungan' ? 'tabungan' : ada(db, 'Pos', k, null, 'Pos').id;   // SA-tabungan = saldo awal Tabungan
        baru.push({ id: 'SA-' + k, pos: pos, n: uang(isi[k] === '' ? 0 : isi[k], 'saldo_' + k, 'Saldo awal', { min: -MAKS }) });
      });
      baru.forEach(function (x) {
        const lama = db.ambil('Transaksi', x.id);
        if (!x.n) { if (lama) db.hapus('Transaksi', x.id); return; }
        if (lama && lama.nominal === x.n) return;
        db.taruh('Transaksi', { id: x.id, tanggal: lama ? lama.tanggal : c.hari, jenis: 'saldo_awal', sumber_id: '', pos_id: x.pos, target_id: '', nominal: x.n, keterangan: lama ? lama.keterangan : 'Saldo awal', file_id: '', dibuat: lama ? lama.dibuat : c.kini, diubah: lama ? c.kini : '' });
      });
    }
  };

  /* c = { hari: 'YYYY-MM-DD', kini: 'YYYY-MM-DD HH:mm:ss' } */
  function jalankan(db, aksi, p, c) {
    const fn = Object.prototype.hasOwnProperty.call(AKSI, aksi) ? AKSI[aksi] : null;
    if (!fn) throw galat('Aksi tidak dikenal.');
    return fn(db, p || {}, c);
  }

  return {
    SKEMA: SKEMA, ANGKA: ANGKA, YATIDAK: YATIDAK, TANGGAL: TANGGAL, AWAL: AWAL, WARNA: WARNA, IKON: IKON, KATEGORI: KATEGORI, WAKTU: WAKTU,
    kunciBaris: kunciBaris, jalankan: jalankan, perluAlokasi: perluAlokasi, alokasiOtomatis: alokasiOtomatis, perluMigrasi: perluMigrasi, migrasiData: migrasiData, galat: galat, rp: rp,
    tambahHari: tambahHari, tambahBulan: tambahBulan, hariDalamBulan: hariDalamBulan, nomorHari: nomorHari, senin: senin, awalPekan: awalPekan, pekan: pekan, jumlahPekan: jumlahPekan, batasDepan: batasDepan,
    keHari: keHari, tanggalBenar: tanggalBenar, bulanBenar: bulanBenar
  };
})();
