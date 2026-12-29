/* =====================================================================
 * DOMPET BUNDA — hal-transaksi.js: formulir catat, riwayat transaksi, isi toples
 * ===================================================================== */
var Trans = (function () {
  'use strict';
  const JENIS = { pemasukan: 'Pemasukan', pengeluaran: 'Pengeluaran', alokasi: 'Alokasi', cicilan_target: 'Cicilan target', setor_tabungan: 'Setor tabungan', tarik_tabungan: 'Tarik tabungan', saldo_awal: 'Saldo awal' };
  const TABUNGAN = { nama: 'Tabungan', warna: 'toska', ikon: 'savings' };
  const pos = function (id) { return Toko.T.Pos.get(id) || (id === 'tabungan' ? TABUNGAN : { nama: 'Uang utama', warna: 'lavender', ikon: 'account_balance_wallet' }); };
  function info(t) {
    if (t.jenis === 'pemasukan') { const s = Toko.T.Sumber.get(t.sumber_id); return { n: s ? s.nama : 'Sumber dihapus', i: 'payments', w: 'mint', t: '+', k: 'masuk' }; }
    if (t.jenis === 'cicilan_target') { const g = Toko.T.Target.get(t.target_id); return { n: g ? g.nama : 'Target', i: g ? Rencana.ikonTarget(g.nama) : 'volunteer_activism', w: 'biru', t: '', k: 'pindah' }; }
    if (t.jenis === 'setor_tabungan' || t.jenis === 'tarik_tabungan') return { n: TABUNGAN.nama, i: TABUNGAN.ikon, w: TABUNGAN.warna, t: t.jenis === 'tarik_tabungan' ? '-' : '', k: 'pindah' };
    const p = pos(t.pos_id); return { n: p.nama, i: p.ikon, w: p.warna, t: t.jenis === 'pengeluaran' ? '-' : '', k: t.jenis === 'pengeluaran' ? 'keluar' : 'pindah' };
  }
  function bukti(t) { return !t.file_id ? '' : t.file_id === 'menunggu' ? '<span class="lencana w-biru">Mengunggah bukti…</span>' : '<a class="bulat" href="https://drive.google.com/file/d/' + esc(t.file_id) + '/view" target="_blank" rel="noopener" aria-label="Lihat bukti pembayaran" title="Lihat bukti pembayaran">' + ik('description') + '</a>'; }
  function baris(t, o) {
    o = o || {}; const f = info(t), jd = t.jenis === 'cicilan_target' && o.judulTarget ? f.n + (t.keterangan ? ' · ' + t.keterangan : '') : t.keterangan || JENIS[t.jenis] + (/_tabungan$/.test(t.jenis) ? '' : ' ' + f.n), jadwal = t.tanggal > Toko.x().hari;
    const sub = o.sub ? o.sub(t, f) : f.n + (t.jenis === 'pemasukan' || t.jenis === 'pengeluaran' ? '' : ' · ' + JENIS[t.jenis]) + (o.tanggal ? ' · ' + H.tgl(t.tanggal) : '');
    return '<li class="brs' + (jadwal ? ' terjadwal' : '') + '">' + UI.medali(f.i, f.w) + '<div class="brs-t"><b>' + esc(jd) + (jadwal ? ' ' + UI.lencana('Terjadwal', 'biru') : '') + '</b><span>' + esc(sub) + '</span></div><strong class="nom ' + (o.plus ? 'masuk' : f.k) + '">' + (o.plus ? '+' : t.nominal < 0 ? '' : f.t) + H.rp(t.nominal) + '</strong><div class="brs-a">' + bukti(t) + UI.bulat('edit', 'ubahTransaksi', t.id, 'Ubah ' + jd) + UI.bulat('delete', 'hapusTransaksi', t.id, 'Hapus ' + jd, 'merah') + '</div></li>';
  }

  /* ---------- formulir ---------- */
  function opsiPos(pilih) { const x = Toko.x(); return H.posUrut(Toko.T).filter(function (p) { return p.aktif || p.id === pilih || (x.pos[p.id] || 0) !== 0; }).map(function (p) { const s = x.pos[p.id] || 0; return [p.id, p.nama + ' (' + (s < 0 ? 'Minus ' : 'Sisa ') + H.rp(s) + ')']; }); }
  const opsiSumber = function () { return Array.from(Toko.T.Sumber.values()).map(function (s) { return [s.id, s.nama]; }); };
  const opsiTarget = function (pilih) { return Array.from(Toko.T.Target.values()).filter(function (t) { return t.status !== 'dipakai' || t.id === pilih; }).map(function (t) { return [t.id, t.nama]; }); };

  function form(a) {
    a = a || {}; const lama = a.id && Toko.T.Transaksi.has(a.id), jenis = a.jenis || 'pengeluaran', biasa = jenis === 'pemasukan' || jenis === 'pengeluaran', bl = String(a.id || '').indexOf('BL-') === 0, hari = H.hariIni();
    let berkas = null, hapusFile = false, sibuk = false;
    if (!biasa && jenis === 'cicilan_target' && !opsiTarget(a.target_id).length) { UI.toast('Buat target impian dulu, Bunda.', 'gagal'); return null; }
    const judul = lama ? { alokasi: 'Ubah Alokasi', cicilan_target: 'Ubah Cicilan', setor_tabungan: 'Ubah Setoran', tarik_tabungan: 'Ubah Penarikan', saldo_awal: 'Ubah Saldo Awal' }[jenis] || 'Ubah Catatan' : { alokasi: 'Tambah Isi Toples', cicilan_target: 'Cicil Target', setor_tabungan: 'Setor Tabungan', tarik_tabungan: 'Tarik Tabungan' }[jenis] || 'Catat Transaksi';
    const sub = { alokasi: 'Memindahkan uang utama ke toples. Bukan pengeluaran.', cicilan_target: 'Mengurangi uang utama, menambah dana target.', setor_tabungan: 'Memindahkan uang utama ke Tabungan. Bukan pengeluaran.', tarik_tabungan: 'Mengurangi Tabungan. Tidak kembali ke uang utama dan bukan pengeluaran.', saldo_awal: '' }[jenis] || (bl ? 'Dari daftar belanja. Perubahan harga ikut memperbarui daftarnya.' : 'Pilih Masuk untuk uang utama atau Keluar dari toples.');
    const isi = (biasa ? '<fieldset class="segmen"' + (bl ? ' disabled' : '') + '><legend>Jenis Transaksi</legend><label><input type="radio" name="jenis" value="pemasukan"' + (jenis === 'pemasukan' ? ' checked' : '') + '><span class="s-masuk">Masuk</span></label><label><input type="radio" name="jenis" value="pengeluaran"' + (jenis === 'pengeluaran' ? ' checked' : '') + '><span class="s-keluar">Keluar</span></label></fieldset>' : '') +
      '<div class="dua">' + UI.isian('tanggal', 'Tanggal', a.tanggal || hari, { t: 'date', x: ' max="' + LOGIKA.batasDepan(hari) + '" required' }) + UI.isianUang('nominal', 'Nominal (Rp)', a.nominal, { minus: jenis === 'saldo_awal', x: ' data-fokus enterkeyhint="next"' }) + '</div>' +
      (biasa ? UI.pilihan('sumber_id', 'Sumber Pemasukan', opsiSumber(), a.sumber_id, { k: 'p-masuk' }) : '') +
      (jenis === 'cicilan_target' ? UI.pilihan('target_id', 'Target Impian', opsiTarget(a.target_id), a.target_id) : '') +
      (biasa || jenis === 'alokasi' ? UI.pilihan('pos_id', 'Pos Toples', opsiPos(a.pos_id), a.pos_id, { k: biasa ? 'p-keluar' : '', x: bl ? ' disabled' : '' }) : '') +
      (jenis === 'saldo_awal' ? '<p class="keterangan">Milik: <b>' + esc(a.pos_id ? pos(a.pos_id).nama : 'Uang utama') + '</b></p>' : '') +
      UI.isian('keterangan', 'Keterangan' + (biasa ? '' : ' (boleh kosong)'), a.keterangan || '', { x: ' maxlength="200" placeholder="' + ({ pemasukan: 'Contoh: Gaji bulan ini', alokasi: 'Contoh: Tambahan untuk Adik', cicilan_target: 'Contoh: Cicilan Desember', setor_tabungan: 'Contoh: Sisa uang bulan ini', tarik_tabungan: 'Contoh: Untuk biaya sekolah' }[jenis] || 'Contoh: Bayar UKT semester genap') + '"' }) +
      (biasa ? '<div class="bukti p-kuliah"><div class="bukti-j">' + ik('upload_file') + '<b>Bukti Pembayaran Kuliah (Foto / PDF)</b>' + UI.lencana('Khusus Kuliah', 'biru') + '</div><label class="btn garis"><input type="file" accept="image/*,application/pdf" class="sr">' + ik('add_photo_alternate') + '<span class="bukti-n">Pilih Berkas (Maks. 5 MB)</span></label><button type="button" class="btn lembut kecil bukti-x" data-a="buangBerkas" hidden>' + ik('delete') + '<span>Lepas bukti</span></button><p>Disimpan otomatis ke Google Drive: Dompet Bunda/Bukti Kuliah</p></div>' : '');
    const kaki = lama || !biasa ? UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) : UI.tombol('Simpan & Catat Lagi', { k: 'lembut', kirim: 1, x: ' value="lagi"' });
    return UI.jendela({
      judul: judul, sub: sub, isi: isi, k: 'layar', kaki: kaki + UI.tombol(lama ? 'Simpan Perubahan' : 'Simpan Transaksi', { k: 'utama', i: 'check', kirim: 1 }),
      aksi: { buangBerkas: function (t, j) { berkas = null; hapusFile = true; tampilBerkas(j); } },
      saatBuka: function (j) {
        const atur = function () { const v = UI.baca(j.form), m = v.jenis === 'pemasukan'; if (!biasa) return; $$('.p-masuk', j.el).forEach(function (e) { e.hidden = !m; }); $$('.p-keluar', j.el).forEach(function (e) { e.hidden = m; }); $$('.p-kuliah', j.el).forEach(function (e) { e.hidden = m || v.pos_id !== 'kuliah'; }); $('[name=keterangan]', j.el).placeholder = m ? 'Contoh: Gaji bulan ini' : v.pos_id === 'kuliah' ? 'Contoh: Bayar UKT semester genap' : 'Contoh: Sayur dan lauk'; };
        j.form.addEventListener('change', atur); atur(); tampilBerkas(j);
        const f = $('input[type=file]', j.el); if (f) f.addEventListener('change', function () { const g = f.files[0]; f.value = ''; if (!g) return; sibuk = true; $('.bukti-n', j.el).textContent = 'Menyiapkan berkas…'; siapkanBerkas(g).then(function (b) { berkas = b; hapusFile = false; }, function (e) { UI.toast(e.message, 'gagal'); }).then(function () { sibuk = false; tampilBerkas(j); }); });
      },
      kirim: function (v, j, t) {
        if (sibuk) { UI.toast('Tunggu sebentar, berkas masih disiapkan.', 'gagal'); return; }
        const js = biasa ? (bl ? 'pengeluaran' : v.jenis) : jenis, p = { id: a.id || Toko.idBaru('T'), jenis: js, tanggal: v.tanggal, nominal: v.nominal, keterangan: v.keterangan };
        if (js === 'pemasukan') p.sumber_id = v.sumber_id; if (js === 'pengeluaran' || js === 'alokasi') p.pos_id = bl ? 'belanja' : v.pos_id; if (js === 'cicilan_target') p.target_id = v.target_id;
        if (js === 'pengeluaran' && p.pos_id === 'kuliah') { if (berkas) { p.berkas = berkas; p.file_baru = 'menunggu'; } else if (hapusFile) p.hapus_file = true; }
        const lagi = t && t.value === 'lagi', jadwal = LOGIKA.tanggalBenar(v.tanggal) && v.tanggal > hari;
        if (UI.simpan(j, 'transaksi.simpan', p, { pesan: jadwal ? 'Terjadwal ' + H.tgl(v.tanggal) + '. Dihitung saat tanggalnya tiba.' : lama ? 'Perubahan tersimpan.' : 'Transaksi tersimpan.', buka: function () { return form(Object.assign({}, a, p)); } }) && lagi) form({ jenis: js, tanggal: v.tanggal, pos_id: p.pos_id, sumber_id: p.sumber_id });
      }
    });
    function tampilBerkas(j) { const n = $('.bukti-n', j.el); if (!n) return; const ada = !hapusFile && a.file_id; n.textContent = berkas ? berkas.nama + ' (' + Math.max(1, Math.round(berkas.b64.length * .75 / 1024)) + ' KB)' : ada ? 'Ganti bukti yang tersimpan' : 'Pilih Berkas (Maks. 5 MB)'; $('.bukti-x', j.el).hidden = !(berkas || ada); }
  }
  /* foto dikecilkan dulu di HP (sisi terpanjang 1600 px) supaya unggahan cepat dan hemat kuota */
  function siapkanBerkas(f) {
    const b64 = function (b) { return new Promise(function (ok, no) { const r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.onerror = function () { no(new Error('Berkas tidak terbaca.')); }; r.readAsDataURL(b); }); };
    const cek = function (b, nama) { if (b.size > 5 * 1024 * 1024) throw new Error('Ukuran berkas maksimal 5 MB.'); return b64(b).then(function (s) { return { nama: nama, b64: s }; }); };
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) return Promise.resolve().then(function () { return cek(f, f.name); });
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic)$/i.test(f.name)) return Promise.reject(new Error('Bukti harus berupa foto atau PDF.'));
    return new Promise(function (ok, no) { const u = URL.createObjectURL(f), im = new Image(); im.onload = function () { const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { if (b) ok(b); else no(new Error('Foto tidak bisa diproses.')); }, 'image/jpeg', .82); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('Foto tidak bisa dibuka di perangkat ini. Coba simpan sebagai JPG dulu.')); }; im.src = u; })
      .then(function (b) { return cek(b, f.name.replace(/\.\w+$/, '') + '.jpg'); });
  }

  Aksi.catat = function (t) { form({ jenis: t.dataset.jenis || 'pengeluaran', pos_id: t.dataset.pos, target_id: t.dataset.target }); };
  Aksi.ubahTransaksi = function (t) { const r = Toko.T.Transaksi.get(t.dataset.id); if (r) form(r); };
  Aksi.hapusTransaksi = function (t) {
    const r = Toko.T.Transaksi.get(t.dataset.id); if (!r) return; const f = info(r), akibat = { pemasukan: 'Uang utama', cicilan_target: 'Uang utama dan dana target', setor_tabungan: 'Uang utama dan Tabungan', tarik_tabungan: 'Saldo Tabungan', saldo_awal: 'Saldo ' + f.n }[r.jenis] || 'Saldo toples ' + f.n;
    UI.tanya({ judul: 'Hapus Catatan Ini?', pesan: '"' + (r.keterangan || JENIS[r.jenis]) + '" ' + H.rp(r.nominal) + '. ' + akibat + ' dihitung ulang otomatis.' + (r.id.indexOf('BL-') === 0 ? ' Barangnya kembali ke belum dibeli.' : '') + (r.file_id ? ' Bukti ikut dipindahkan ke Sampah Drive.' : '') }).then(function (y) { if (y) UI.langsung('transaksi.hapus', { id: r.id }, 'Catatan dihapus.'); });
  };
  return { baris: baris, info: info, form: form, pos: pos, JENIS: JENIS };
})();

/* ---------- Halaman Catat Transaksi (riwayat) ---------- */
(function () {
  const awal = function () { return { q: '', periode: H.hariIni().slice(0, 7), jenis: '', milik: '', dari: '', sampai: '', n: 50 }; }; let v = null;
  Router.daftar('catat', {
    judul: 'Catat Transaksi', masuk: function () { v = v || awal(); v.n = 50; },
    gambar: function () { return UI.kepala('Catat Transaksi', 'Semua uang masuk, keluar, alokasi, dan cicilan. Bisa dicari, diubah, atau dihapus.', UI.tombol('Catat Transaksi', { k: 'utama', i: 'add_circle', a: 'catat' })) + '<section class="kartu"><div class="saringan" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar() + '</div></section>'; },
    bagian: {
      saring: function () {
        const T = Toko.T, grup = [['', 'Semua pos, sumber, target'], { grup: 'Pos', isi: H.posUrut(T).map(function (p) { return ['p:' + p.id, p.nama]; }) }, { grup: 'Sumber', isi: Array.from(T.Sumber.values()).map(function (s) { return ['s:' + s.id, s.nama]; }) }]; if (T.Target.size) grup.push({ grup: 'Target', isi: Array.from(T.Target.values()).map(function (t) { return ['t:' + t.id, t.nama]; }) });
        return UI.cari(v.q, 'Cari keterangan, pos, atau nominal') + Saring.periode(v) + UI.saring('jenis', 'Jenis', [['', 'Semua jenis']].concat(Object.keys(Trans.JENIS).map(function (j) { return [j, Trans.JENIS[j]]; })), v.jenis) + UI.saring('milik', 'Pos, sumber, atau target', grup, v.milik) + Saring.reset();
      },
      daftar: function () {
        const kata = Saring.kata(v.q), m = v.milik.slice(2), mk = { p: 'pos_id', s: 'sumber_id', t: 'target_id' }[v.milik[0]], hari = Toko.x().hari, jadwal = []; let masuk = 0, keluar = 0;
        const d = Toko.x().urut.filter(function (t) {
          if ((v.jenis && t.jenis !== v.jenis) || (mk && t[mk] !== m) || !(v.q ? kata(t.keterangan + ' ' + Trans.info(t).n + ' ' + Trans.JENIS[t.jenis] + ' ' + t.nominal + ' ' + H.rp(t.nominal) + ' ' + H.tgl(t.tanggal)) : true)) return false;
          if (t.tanggal > hari) { jadwal.unshift(t); return false; }                                  // terjadwal: selalu tampil di atas, tanggal terdekat dulu
          if (!Saring.cocok(v, t.tanggal)) return false;
          if (t.jenis === 'pemasukan') masuk += t.nominal; if (t.jenis === 'pengeluaran') keluar += t.nominal; return true;
        });
        if (!d.length && !jadwal.length) return Toko.x().urut.length ? UI.kosong('search', 'Tidak ada catatan yang cocok', 'Coba ubah kata pencarian atau tekan Reset Filter.') : UI.kosong('receipt_long', 'Belum ada catatan', 'Mulai dari pemasukan pertama atau belanja hari ini.', UI.tombol('Catat Transaksi', { k: 'utama', i: 'add', a: 'catat' }));
        let tg = '', s = '<div class="jumlah"><span>' + d.length + ' catatan</span><span>Masuk <b class="masuk">' + H.rp(masuk) + '</b></span><span>Keluar <b class="keluar">' + H.rp(keluar) + '</b></span></div><ul class="daftar">' + (jadwal.length ? '<li class="hari-j">Terjadwal · ' + jadwal.length + ' catatan, dihitung saat tanggalnya tiba</li>' + jadwal.map(function (t) { return Trans.baris(t, { tanggal: true }); }).join('') : '');
        d.slice(0, v.n).forEach(function (t) { if (t.tanggal !== tg) { tg = t.tanggal; s += '<li class="hari-j">' + H.namaHari(tg) + ', ' + H.tgl(tg) + '</li>'; } s += Trans.baris(t); });
        return s + '</ul>' + (d.length > v.n ? '<div class="lagi">' + UI.tombol('Tampilkan ' + Math.min(100, d.length - v.n) + ' lagi', { k: 'lembut', a: 'lagi' }) + '</div>' : '');
      }
    },
    saring: function (k, n) { v[k] = n; v.n = 50; if (k === 'periode') Router.bagian('saring'); Router.bagian('daftar'); },
    aksi: { reset: function () { v = awal(); Router.bagian('saring'); Router.bagian('daftar'); }, lagi: function () { v.n += 100; Router.bagian('daftar'); } }
  });
})();

/* ---------- Halaman isi toples ---------- */
(function () {
  let q = '';
  Router.daftar('toples', {
    judul: 'Toples', menu: 'dashboard', masuk: function () { q = ''; },
    gambar: function (id) {
      const p = Toko.T.Pos.get(id); if (!p) return UI.kepala('Toples tidak ditemukan', 'Pos ini mungkin sudah dihapus dari Google Sheets.', '', '#/dashboard');
      const b = St.bulan, kini = H.hariIni().slice(0, 7), x = Toko.x(), m = H.bulan(x, b), saldo = b === kini ? x.pos[id] || 0 : H.saldoAkhir(x, id, b), alok = m.alokasi[id] || 0, pakai = m.pos[id] || 0, bawa = saldo - alok + pakai, n = x.urut.filter(function (t) { return t.pos_id === id && t.jenis === 'pengeluaran' && t.tanggal.slice(0, 7) === b; }).length;
      return UI.kepala('Toples ' + esc(p.nama) + ' ' + UI.lencana(p.aktif ? 'Aktif' : 'Nonaktif', p.aktif ? p.warna : 'abu'), 'Sisa saldo terbawa otomatis ke bulan berikutnya.', Saring.bulan(b), '#/dashboard') +
        '<div class="tiga"><section class="kartu angka-k w-' + p.warna + '"><h2>' + (b === kini ? 'Sisa Saldo Toples' : 'Saldo Akhir ' + H.blnPendek(b)) + '</h2><strong class="' + (saldo < 0 ? 'keluar' : '') + '">' + H.rp(saldo) + '</strong><p>' + (bawa ? (bawa < 0 ? 'Terpotong minus ' : 'Termasuk sisa ') + H.blnPendek(LOGIKA.tambahBulan(b, -1)) + ' ' + H.rp(Math.abs(bawa)) : 'Tidak ada sisa bulan sebelumnya') + '</p></section>' +
        '<section class="kartu angka-k"><h2>Anggaran Bulanan</h2><strong>' + H.rp(p.anggaran_bulanan) + '</strong><p>' + (alok ? 'Masuk ' + H.blnPendek(b) + ': ' + H.rp(alok) : 'Masuk otomatis tiap tanggal 1') + '</p></section>' +
        '<section class="kartu angka-k"><h2>Terpakai ' + (b === kini ? 'Bulan Ini' : H.bln(b)) + '</h2><strong class="keluar">' + H.rp(pakai) + '</strong><p>' + n + ' catatan pengeluaran</p></section></div>' +
        '<section class="kartu"><div class="kartu-k"><h2>Daftar Pengeluaran ' + esc(p.nama) + '</h2><div class="kartu-a">' + UI.tombol('Tambah Isi', { k: 'lembut', i: 'savings', a: 'catat', x: ' data-jenis="alokasi" data-pos="' + esc(id) + '"' }) + UI.tombol('Tambah Pengeluaran', { k: 'utama', i: 'add', a: 'catat', x: ' data-pos="' + esc(id) + '"' }) + '</div></div><div class="saringan" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar(id) + '</div></section>';
    },
    bagian: {
      saring: function () { return UI.cari(q, 'Cari pengeluaran') + Saring.reset(); },
      daftar: function (id) {
        const kata = Saring.kata(q), d = Toko.x().urut.filter(function (t) { return t.pos_id === id && t.jenis === 'pengeluaran' && t.tanggal.slice(0, 7) === St.bulan && kata(t.keterangan + ' ' + t.nominal + ' ' + H.tgl(t.tanggal)); });
        return d.length ? '<ul class="daftar">' + d.map(function (t) { return Trans.baris(t, { sub: function () { return H.tgl(t.tanggal) + ' · Pengeluaran'; } }); }).join('') + '</ul>' : UI.kosong('eco', q ? 'Tidak ada yang cocok' : 'Belum ada pengeluaran', q ? 'Coba kata lain atau tekan Reset Filter.' : 'Toples ini belum dipakai pada ' + H.bln(St.bulan) + '.');
      }
    },
    saring: function (k, n) { if (k === 'bulan') { St.bulan = n; Router.gambar(); } else { q = n; Router.bagian('daftar'); } },
    aksi: { reset: function () { q = ''; St.bulan = H.hariIni().slice(0, 7); Router.gambar(); } }
  });
})();

/* ---------- Halaman Tabungan: saldo sendiri, terpisah dari toples dan Target Impian ---------- */
(function () {
  const awal = function () { return { q: '', periode: 'semua', dari: '', sampai: '', n: 50 }; }; let v = awal();
  const milik = function (t) { return t.jenis === 'setor_tabungan' || t.jenis === 'tarik_tabungan' || (t.jenis === 'saldo_awal' && t.pos_id === 'tabungan'); };
  const setor = function (k) { return UI.tombol('Setor', { k: k || 'utama', i: 'add', a: 'catat', x: ' data-jenis="setor_tabungan"' }); };
  Router.daftar('tabungan', {
    judul: 'Tabungan', menu: 'dashboard', masuk: function () { v.n = 50; },
    gambar: function () {
      const x = Toko.x(), m = H.bulan(x, x.hari.slice(0, 7)), sa = Toko.T.Transaksi.get('SA-tabungan');
      return UI.kepala('Tabungan', 'Terpisah dari toples dan Target Impian. Setor atau tarik kapan saja, nominalnya bebas.', UI.tombol('Tarik', { k: 'lembut', i: 'remove', a: 'catat', x: ' data-jenis="tarik_tabungan"' }) + setor(), '#/dashboard') +
        '<div class="tiga"><section class="kartu angka-k w-biru"><h2>Saldo Tabungan</h2><strong class="' + (x.tabungan < 0 ? 'keluar' : '') + '">' + H.rp(x.tabungan) + '</strong><p>' + (sa && sa.tanggal <= x.hari ? 'Termasuk saldo awal ' + H.rp(sa.nominal) : 'Semua setoran dikurangi penarikan') + '</p></section>' +
        '<section class="kartu angka-k w-mint"><h2>Disetor Bulan Ini</h2><strong>' + H.rp(m.setor) + '</strong><p>Dari uang utama</p></section>' +
        '<section class="kartu angka-k w-pink"><h2>Ditarik Bulan Ini</h2><strong>' + H.rp(m.tarik) + '</strong><p>Tidak dihitung sebagai pengeluaran</p></section></div>' +
        '<section class="kartu"><div class="kartu-k"><h2>Riwayat Tabungan</h2></div><div class="saringan" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar() + '</div></section>';
    },
    bagian: {
      saring: function () { return UI.cari(v.q, 'Cari setoran atau penarikan') + Saring.periode(v) + Saring.reset(); },
      daftar: function () {
        const kata = Saring.kata(v.q), d = Toko.x().urut.filter(function (t) { return milik(t) && Saring.cocok(v, t.tanggal) && kata(t.keterangan + ' ' + Trans.JENIS[t.jenis] + ' ' + t.nominal + ' ' + H.rp(t.nominal) + ' ' + H.tgl(t.tanggal)); });
        if (!d.length) return UI.kosong('savings', Toko.x().urut.some(milik) ? 'Tidak ada yang cocok' : 'Belum ada catatan tabungan', Toko.x().urut.some(milik) ? 'Coba kata lain atau tekan Reset Filter.' : 'Tekan Setor setiap kali Bunda menabung.', Toko.x().urut.some(milik) ? '' : setor());
        return '<ul class="daftar">' + d.slice(0, v.n).map(function (t) { return Trans.baris(t, { plus: t.jenis === 'setor_tabungan', sub: function () { return H.tgl(t.tanggal) + ' · ' + (t.jenis === 'setor_tabungan' ? 'Setor dari uang utama' : Trans.JENIS[t.jenis]); } }); }).join('') + '</ul>' + (d.length > v.n ? '<div class="lagi">' + UI.tombol('Tampilkan lagi', { k: 'lembut', a: 'lagi' }) + '</div>' : '');
      }
    },
    saring: function (k, n) { v[k] = n; v.n = 50; if (k === 'periode') Router.bagian('saring'); Router.bagian('daftar'); },
    aksi: { reset: function () { v = awal(); Router.bagian('saring'); Router.bagian('daftar'); }, lagi: function () { v.n += 100; Router.bagian('daftar'); } }
  });
})();
