/* =====================================================================
 * DOMPET BUNDA — hal-dapur.js: Menu Mingguan & Daftar Belanja, Catatan Harian
 * ===================================================================== */
(function () {
  'use strict';
  let sn = '', v = { q: '', status: '' }; const J = { pagi: 'Pagi', siang: 'Siang', malam: 'Malam' };
  const judulPekan = function (s) { const z = LOGIKA.tambahHari(s, 6); return +s.slice(8) + (s.slice(5, 7) === z.slice(5, 7) ? '' : ' ' + H.blnPendek(s)) + ' – ' + H.tgl(z); };
  function formMenu(t, isi) {
    const T = Toko.T, n = function (w) { if (isi) return isi[w]; const m = T.Menu.get(t + '-' + w); return m ? m.nama_menu : ''; };
    return UI.jendela({ judul: 'Menu ' + H.namaHari(t), sub: H.tgl(t), kaki: UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) + UI.tombol('Simpan Menu', { k: 'utama', i: 'check', kirim: 1 }), isi: UI.isian('pagi', 'Pagi', n('pagi'), { x: ' maxlength="80" data-fokus placeholder="Contoh: Nasi uduk"' }) + UI.isian('siang', 'Siang', n('siang'), { x: ' maxlength="80" placeholder="Contoh: Sayur asem dan ikan"' }) + UI.isian('malam', 'Malam', n('malam'), { x: ' maxlength="80" placeholder="Contoh: Sop ayam wortel"' }), kirim: function (f, j) { UI.simpan(j, 'menu.hari', { tanggal: t, isi: f }, { pesan: 'Menu tersimpan.', buka: function (p) { return formMenu(t, p.isi); } }); } });
  }
  function formBarang(a) {
    a = a || {}; const lama = !!(a.id && Toko.T.Belanja.has(a.id));
    return UI.jendela({
      judul: lama ? 'Ubah Barang' : 'Tambah Barang', sub: 'Belanja pekan ' + judulPekan(a.minggu || sn), isi: UI.isian('barang', 'Nama Barang', a.barang, { x: ' maxlength="80" data-fokus placeholder="Contoh: Ayam kampung"' }) + '<div class="dua">' + UI.isian('jumlah', 'Jumlah (boleh kosong)', a.jumlah, { x: ' maxlength="40" placeholder="Contoh: 1 ekor"' }) + UI.isianUang('perkiraan_harga', 'Perkiraan Harga', a.perkiraan_harga) + '</div>',
      kaki: (lama ? UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) : UI.tombol('Simpan & Tambah Lagi', { k: 'lembut', kirim: 1, x: ' value="lagi"' })) + UI.tombol('Simpan', { k: 'utama', i: 'check', kirim: 1 }),
      kirim: function (f, j, t) { const lagi = t && t.value === 'lagi'; if (UI.simpan(j, 'belanja.simpan', Object.assign({ id: a.id || Toko.idBaru('B'), minggu: a.minggu || sn }, f), { pesan: lagi ? '' : 'Barang tersimpan.', buka: formBarang }) && lagi) formBarang({ minggu: a.minggu || sn }); }
    });
  }
  function barang(b) {
    const id = esc(b.id), tercatat = b.dibeli && b.harga_asli > 0;
    return '<li class="brs belanja' + (b.dibeli ? ' sudah' : '') + '"><label class="cek"><input type="checkbox" data-u="beli" data-id="' + id + '"' + (b.dibeli ? ' checked' : '') + ' aria-label="Sudah dibeli: ' + esc(b.barang) + '"><i>' + ik('check') + '</i></label><button type="button" class="brs-t" data-a="ubah" data-id="' + id + '"><b>' + esc(b.barang) + '</b><span>' + (b.jumlah ? esc(b.jumlah) + ' · ' : '') + (tercatat ? 'Sudah dibeli · Tercatat ke Pos Belanja' : b.dibeli ? 'Isi harga asli agar tercatat' : 'Belum dibeli') + '</span></button><div class="harga"><span>Perkiraan: ' + H.rp(b.perkiraan_harga) + '</span><input class="inp" id="h-' + id + '" data-uang data-u="harga" data-id="' + id + '" inputmode="numeric" placeholder="Harga asli (Rp)" aria-label="Harga asli ' + esc(b.barang) + '" value="' + (b.harga_asli ? H.rp(b.harga_asli) : '') + '"></div>' + UI.bulat('delete', 'hapus', b.id, 'Hapus ' + b.barang, 'merah') + '</li>';
  }
  const beli = function (id, dibeli, harga) { const b = Toko.T.Belanja.get(id); if (!b || (b.dibeli === dibeli && (b.harga_asli || 0) === (harga || 0))) return; UI.langsung('belanja.beli', { id: id, dibeli: dibeli, harga_asli: harga || 0, tanggal: H.hariIni() }, dibeli && harga > 0 ? 'Tercatat di toples Belanja.' : b.transaksi_id ? 'Catatan belanja dibatalkan.' : ''); };

  Router.daftar('menu', {
    judul: 'Menu & Belanja', masuk: function () { sn = sn || LOGIKA.awalPekan(H.hariIni()); },
    gambar: function () {
      const T = Toko.T, hari = H.hariIni(), kini = LOGIKA.awalPekan(hari), s = Toko.x().pos.belanja || 0; let b = '';
      for (let i = 0; i < 7; i++) { const t = LOGIKA.tambahHari(sn, i); b += '<button type="button" class="menu-b' + (t === hari ? ' kini' : '') + '" data-a="isiMenu" data-id="' + t + '" aria-label="Isi menu ' + H.namaHari(t) + '"><b>' + H.namaHari(t) + '<small>' + H.tglPendek(t) + '</small></b>' + LOGIKA.WAKTU.map(function (w) { const m = T.Menu.get(t + '-' + w); return '<span data-l="' + J[w] + '">' + (m ? esc(m.nama_menu) : '<em>–</em>') + '</span>'; }).join('') + '</button>'; }
      return UI.kepala('Menu & Daftar Belanja', 'Belanja yang dicentang otomatis tercatat ke toples Belanja.', UI.tombol('Salin Pekan Lalu', { k: 'lembut', i: 'content_copy', a: 'salin' }) + '<a class="sisa' + (s < 0 ? ' merah' : '') + '" href="#/toples/belanja"><span>Sisa Toples Belanja</span><b>' + H.rp(s) + '</b></a>') +
        '<div class="pindah">' + UI.bulat('chevron_left', 'mundur', '', 'Pekan sebelumnya', 'garis') + '<b>' + judulPekan(sn) + (sn === kini ? ' ' + UI.lencana('Pekan ini', 'mint') : '') + '</b>' + UI.bulat('chevron_right', 'maju', '', 'Pekan berikutnya', 'garis') + (sn === kini ? '' : UI.tombol('Pekan ini', { k: 'polos kecil', a: 'kini' })) + '</div>' +
        '<section class="kartu"><div class="kartu-k"><h2>Menu Masakan</h2><span class="kecil">Ketuk hari untuk mengisi</span></div><div class="menu-t"><div class="menu-h"><b>Hari</b><span>Pagi</span><span>Siang</span><span>Malam</span></div>' + b + '</div></section>' +
        '<section class="kartu"><div class="kartu-k"><div><h2>Daftar Belanja</h2><p class="kecil" data-bagian="ringkas">' + this.bagian.ringkas() + '</p></div>' + UI.tombol('Tambah Barang', { k: 'utama', i: 'add', a: 'tambah' }) + '</div><div class="saringan" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar() + '</div></section>';
    },
    bagian: {
      saring: function () { return UI.cari(v.q, 'Cari barang') + UI.saring('status', 'Status', [['', 'Semua barang'], ['belum', 'Belum dibeli'], ['sudah', 'Sudah dibeli']], v.status) + Saring.reset(); },
      ringkas: function () { const s = Toko.x().pos.belanja || 0, n = Array.from(Toko.T.Belanja.values()).reduce(function (a, b) { return a + (b.minggu === sn && !b.dibeli ? b.perkiraan_harga : 0); }, 0); return n ? 'Perkiraan belum dibeli: ' + H.rp(n) + ' · ' + (n <= s ? 'Masih aman di bawah sisa ' + H.rp(s) : '<b class="keluar">Melebihi sisa toples ' + H.rp(n - s) + '</b>') : 'Sisa toples Belanja ' + H.rp(s); },
      daftar: function () {
        const kata = Saring.kata(v.q), semua = Array.from(Toko.T.Belanja.values()).filter(function (b) { return b.minggu === sn; }), d = semua.filter(function (b) { return (!v.status || b.dibeli === (v.status === 'sudah')) && kata(b.barang + ' ' + b.jumlah); });
        return d.length ? '<ul class="daftar">' + d.map(barang).join('') + '</ul>' : semua.length ? UI.kosong('search', 'Tidak ada barang yang cocok', 'Coba ubah filter atau tekan Reset Filter.') : UI.kosong('shopping_basket', 'Daftar belanja masih kosong', 'Tambahkan barang beserta perkiraan harganya.', UI.tombol('Tambah Barang', { k: 'utama', i: 'add', a: 'tambah' }));
      }
    },
    saring: function (k, n) { v[k] = n; Router.bagian('daftar'); },
    ubah: function (u, t) {
      const id = t.dataset.id, h = document.getElementById('h-' + id), harga = UI.angka(h.value) || 0;
      if (u === 'beli') { const y = t.checked; beli(id, y, harga); if (y && !harga) { const n = document.getElementById('h-' + id); if (n) n.focus(); } }
      else { h.defaultValue = h.value; beli(id, Toko.T.Belanja.get(id).dibeli, harga); }
    },
    aksi: {
      isiMenu: function (t) { formMenu(t.dataset.id); }, tambah: function () { formBarang(); }, ubah: function (t) { formBarang(Toko.T.Belanja.get(t.dataset.id)); }, mundur: function () { sn = LOGIKA.tambahHari(sn, -7); Router.gambar(); }, maju: function () { sn = LOGIKA.tambahHari(sn, 7); Router.gambar(); }, kini: function () { sn = LOGIKA.awalPekan(H.hariIni()); Router.gambar(); },
      salin: function () { UI.langsung('menu.salin', { ke: sn }, 'Menu pekan lalu disalin. Isian yang sudah ada tidak ditimpa.'); }, reset: function () { v = { q: '', status: '' }; Router.bagian('saring'); Router.bagian('daftar'); },
      hapus: function (t) { const b = Toko.T.Belanja.get(t.dataset.id), h = function () { UI.langsung('belanja.hapus', { id: b.id }, 'Barang dihapus.'); }; UI.tanya({ judul: 'Hapus Barang Ini?', pesan: '"' + b.barang + '" dihapus dari daftar.' + (b.transaksi_id ? ' Pengeluaran ' + H.rp(b.harga_asli) + ' di toples Belanja ikut dihapus.' : '') }).then(function (y) { if (y) h(); }); }
    }
  });
})();

/* ---------- Catatan Harian ---------- */
(function () {
  const W = ['kuning', 'pink', 'biru', 'mint', 'lavender']; let v = { q: '', dari: '', sampai: '', n: 30 };
  function form(a) {
    a = a || {}; const lama = !!(a.id && Toko.T.Catatan.has(a.id));
    return UI.jendela({
      judul: lama ? 'Ubah Catatan' : 'Tulis Catatan', sub: 'Pengingat, jadwal anak, atau ide masakan.', k: 'layar', isi: UI.isian('tanggal', 'Tanggal', a.tanggal || H.hariIni(), { t: 'date' }) + UI.isian('judul', 'Judul', a.judul, { x: ' maxlength="120" data-fokus placeholder="Contoh: Jadwal arisan"' }) + UI.kolom('isi', 'Isi Catatan', '<textarea class="inp" id="f-isi" name="isi" rows="7" maxlength="10000" aria-describedby="g-isi">' + esc(a.isi) + '</textarea>'),
      kaki: UI.tombol('Batal', { k: 'lembut', x: ' data-tutup' }) + UI.tombol('Simpan Catatan', { k: 'utama', i: 'check', kirim: 1 }), kirim: function (f, j) { UI.simpan(j, 'catatan.simpan', Object.assign({ id: a.id || Toko.idBaru('N') }, f), { pesan: 'Catatan tersimpan.', buka: form }); }
    });
  }
  Router.daftar('catatan', {
    judul: 'Catatan Harian', masuk: function () { v.n = 30; },
    gambar: function () { return UI.kepala('Catatan Harian', 'Simpan pengingat rumah tangga, jadwal anak, atau ide masakan Bunda.', UI.tombol('Tulis Catatan', { k: 'utama', i: 'add', a: 'baru' })) + '<div class="saringan lepas" data-bagian="saring">' + this.bagian.saring() + '</div><div data-bagian="daftar">' + this.bagian.daftar() + '</div>'; },
    bagian: {
      saring: function () { return UI.cari(v.q, 'Cari judul, isi, atau tanggal...') + '<div class="rentang"><input class="inp" type="date" id="s-dari" data-f="dari" value="' + esc(v.dari) + '" aria-label="Dari tanggal"><span>s.d.</span><input class="inp" type="date" id="s-sampai" data-f="sampai" value="' + esc(v.sampai) + '" aria-label="Sampai tanggal"></div>' + Saring.reset(); },
      daftar: function () {
        const kata = Saring.kata(v.q), d = Array.from(Toko.T.Catatan.values()).filter(function (c) { return (!v.dari || c.tanggal >= v.dari) && (!v.sampai || c.tanggal <= v.sampai) && kata(c.judul + ' ' + c.isi + ' ' + H.tgl(c.tanggal) + ' ' + c.tanggal); }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : a.id < b.id ? 1 : -1; });
        if (!d.length) return '<section class="kartu">' + UI.kosong('edit_note', Toko.T.Catatan.size ? 'Belum ada catatan yang cocok' : 'Belum ada catatan', 'Yuk tulis pengingat harian atau ide belanja baru supaya tidak ada yang terlewat.', UI.tombol(Toko.T.Catatan.size ? 'Tulis Catatan' : 'Tulis Catatan Pertama', { k: 'utama', i: 'add', a: 'baru' })) + '</section>';
        return '<div class="nota">' + d.slice(0, v.n).map(function (c) { let h = 0; for (let i = 0; i < c.id.length; i++) h = (h * 31 + c.id.charCodeAt(i)) >>> 0; const w = W[h % W.length]; return '<article class="kartu nota-k n-' + w + '"><p class="nota-t t-' + w + '">' + H.tgl(c.tanggal) + '</p><h2>' + esc(c.judul) + '</h2><p class="nota-i">' + esc(c.isi) + '</p><div class="nota-a">' + UI.bulat('delete', 'hapus', c.id, 'Hapus ' + c.judul, 'garis merah') + UI.bulat('edit', 'ubah', c.id, 'Ubah ' + c.judul, 'garis') + '</div></article>'; }).join('') + '</div>' + (d.length > v.n ? '<div class="lagi">' + UI.tombol('Tampilkan lagi', { k: 'lembut', a: 'lagi' }) + '</div>' : '');
      }
    },
    saring: function (k, n) { v[k] = n; Router.bagian('daftar'); },
    aksi: { baru: function () { form(); }, ubah: function (t) { form(Toko.T.Catatan.get(t.dataset.id)); }, lagi: function () { v.n += 60; Router.bagian('daftar'); }, reset: function () { v = { q: '', dari: '', sampai: '', n: 30 }; Router.bagian('saring'); Router.bagian('daftar'); }, hapus: function (t) { const c = Toko.T.Catatan.get(t.dataset.id); UI.tanya({ judul: 'Hapus Catatan Ini?', pesan: '"' + c.judul + '" akan dihapus.' }).then(function (y) { if (y) UI.langsung('catatan.hapus', { id: c.id }, 'Catatan dihapus.'); }); } }
  });
})();
