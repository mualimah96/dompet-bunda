/* =====================================================================
 * DOMPET BUNDA — data.js: hubungan ke server & salinan data di layar
 * · Seluruh data dimuat sekali. Pindah menu, filter, dan pencarian tidak memanggil server.
 * · Setiap perubahan langsung tampil (aturan uangnya sama dengan server), lalu dikirim di belakang layar.
 * · Setiap data punya ID sejak di layar, jadi kiriman ulang saat sinyal putus tidak pernah dobel.
 * ===================================================================== */
var Simpanan = {                                                 // localStorage/sessionStorage yang tidak pernah membuat aplikasi macet
  ambil: function (k, s) { try { return JSON.parse((s || localStorage).getItem('dompetbunda_' + k)); } catch (e) { return null; } },
  taruh: function (k, v, s) { try { (s || localStorage).setItem('dompetbunda_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  buang: function (k, s) { try { (s || localStorage).removeItem('dompetbunda_' + k); } catch (e) { } }
};
function GalatApi(kode, pesan, kolom) { this.code = kode; this.message = pesan; this.fields = kolom || null; }
GalatApi.prototype = Object.create(Error.prototype);

/* ---------- 1. Server ---------- */
var API = {
  url: (window.KONFIG && window.KONFIG.GAS_URL) || '', ms: 0, versi: '',
  siap: function () { return /^https?:\/\/\S+$/.test(this.url) && !/GANTI|XXXX|TEMPEL/.test(this.url); },
  bangunkan: function () { if (this.siap()) try { fetch(this.url + '?w=1', { mode: 'no-cors' }).catch(function () { }); } catch (e) { } },
  /* Semua aksi aman diulang, jadi gangguan jaringan dan server sibuk dicoba lagi otomatis. */
  kirim: function (aksi, p, o) {
    o = o || {}; const self = this, isi = JSON.stringify({ aksi: aksi, token: Sesi.token, p: p || {} });
    const jeda = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
    const coba = function (ke) {
      const c = new AbortController(), batas = setTimeout(function () { c.abort(); }, o.batas || 45000);
      return fetch(self.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: isi, redirect: 'follow', signal: c.signal, keepalive: aksi === 'tulis' && isi.length < 50000 })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { clearTimeout(batas); try { return JSON.parse(t); } catch (e) { throw new GalatApi('ALAMAT', 'Server membalas tidak valid. Pastikan URL di js/config.js berakhiran /exec dan aksesnya "Siapa saja".'); } })
        .then(function (r) {
          if (!r.ok && r.error && r.error.code === 'SERVER_BUSY' && ke < 3) return jeda(800 * (ke + 1)).then(function () { return coba(ke + 1); });
          return r;
        }, function (e) {
          clearTimeout(batas); if (e instanceof GalatApi) throw e;
          if (navigator.onLine !== false && ke < 2) return jeda(700 * (ke + 1)).then(function () { return coba(ke + 1); });
          throw new GalatApi('JARINGAN', navigator.onLine === false ? 'Tidak ada sambungan internet.' : 'Server belum bisa dihubungi.');
        });
    };
    return coba(0).then(function (r) {
      self.ms = r.ms; self.versi = r.versi || self.versi;
      if (r.tokenBaru) Sesi.perbarui(r.tokenBaru);
      if (r.ok) return r.data;
      const g = r.error || {}; if (g.code === 'AUTH_REQUIRED' && aksi !== 'auth.masuk') Sesi.berakhir(g.message);
      throw new GalatApi(g.code || 'SERVER', g.message || 'Terjadi kesalahan.', g.fields);
    });
  }
};

/* ---------- 2. Sesi ---------- */
var Sesi = {
  token: '', me: null, saatBerakhir: null,
  pulihkan: function () { const s = Simpanan.ambil('sesi'); if (s && s.token) { this.token = s.token; this.me = s.me; return true; } return false; },
  mulai: function (token, me) { this.token = token; this.me = me; Simpanan.taruh('sesi', { token: token, me: me }); },
  perbarui: function (token) { this.token = token; Simpanan.taruh('sesi', { token: token, me: this.me }); },
  berakhir: function (pesan) { if (!this.token) return; this.token = ''; Simpanan.buang('sesi'); if (this.saatBerakhir) this.saatBerakhir(pesan); },
  keluar: function () { this.token = ''; this.me = null; Simpanan.buang('sesi'); Toko.kosongkan(); }
};

/* ---------- 3. Toko: data yang dipakai layar ---------- */
var Toko = (function () {
  const TAB = Object.keys(LOGIKA.SKEMA), pendengar = { ubah: [], status: [] };
  const petaKosong = function () { const o = {}; TAB.forEach(function (t) { o[t] = new Map(); }); return o; };
  const K = { T: petaKosong(), v: '', siap: false, rev: 0, status: 'tersimpan', antre: [], waktu: 0 };
  let dasar = petaKosong(), jalan = null, masa = 0, tUlang = null, ulangKe = 0, memuat = null, idx = null, idxRev = -1;

  function siarkan(e, d) { pendengar[e].forEach(function (f) { f(d); }); }
  function setStatus(s) { if (K.status === s) return; K.status = s; siarkan('status', s); }
  const salinPeta = function (a) { const o = {}; TAB.forEach(function (t) { o[t] = new Map(a[t]); }); return o; };
  const dbLokal = {
    semua: function (t) { return Array.from(K.T[t].values()); }, ambil: function (t, k) { return K.T[t].get(k) || null; },
    taruh: function (t, r) { K.T[t].set(LOGIKA.kunciBaris(t, r), r); }, hapus: function (t, k) { K.T[t].delete(k); }, buang: function () { }
  };
  function konteks() { const h = H.hariIni(), d = new Date(Date.now() + 7 * 36e5).toISOString(); return { hari: h, kini: h + ' ' + d.slice(11, 19) }; }
  const terapkanUbah = function (p, u) { Object.keys(u || {}).forEach(function (t) { if (!p[t]) return; Object.keys(u[t]).forEach(function (k) { const r = u[t][k]; if (r) p[t].set(k, r); else p[t].delete(k); }); }); };

  function pasang(boot) {                                         // { v, t: { Tab: { k:[kolom], b:[[nilai]] } } }
    dasar = petaKosong();
    TAB.forEach(function (t) { const s = boot.t[t]; if (!s) return; s.b.forEach(function (b) { const r = {}; s.k.forEach(function (k, i) { r[k] = b[i]; }); dasar[t].set(LOGIKA.kunciBaris(t, r), r); }); });
    rapikan(); K.v = boot.v; K.siap = true; K.waktu = Date.now(); bangunUlang();
  }
  /* baris yang diketik keliru langsung di Google Sheets tidak boleh merusak layar: dilewati dan diberitahukan */
  function rapikan() {
    K.rusak = 0; ['Transaksi', 'Menu', 'Catatan'].forEach(function (t) { dasar[t].forEach(function (r, k) { if (!k || !LOGIKA.tanggalBenar(r.tanggal)) { dasar[t].delete(k); if (t === 'Transaksi') K.rusak++; } }); });
    dasar.Belanja.forEach(function (r, k) { if (!LOGIKA.tanggalBenar(r.minggu)) dasar.Belanja.delete(k); });
    dasar.Target.forEach(function (r) { if (!LOGIKA.tanggalBenar(r.tenggat)) r.tenggat = H.hariIni(); });
    dasar.Pos.forEach(function (r) { if (LOGIKA.WARNA.indexOf(r.warna) < 0) r.warna = 'lavender'; if (LOGIKA.IKON.indexOf(r.ikon) < 0) r.ikon = 'savings'; });
  }
  /* layar = data server + perubahan yang belum terkonfirmasi */
  function bangunUlang() {
    K.T = salinPeta(dasar); const c = konteks(), gugur = [];
    (jalan || []).concat(K.antre).forEach(function (o) { try { LOGIKA.jalankan(dbLokal, o.a, o.p, c); } catch (e) { gugur.push([o, e]); } });
    if (gugur.length) { K.antre = K.antre.filter(function (o) { return !gugur.some(function (g) { return g[0] === o; }); }); gugur.forEach(function (g) { g[0].gagal(g[1]); }); }
    K.rev++; siarkan('ubah');
  }

  /* TULIS. Isian salah → langsung dilempar (tidak ada yang berubah). Benar → layar berubah saat itu juga, janji selesai saat server menyimpan. */
  function tulis(a, p) {
    LOGIKA.jalankan(dbLokal, a, p, konteks());
    masa++; K.rev++;
    const janji = new Promise(function (ok, gagal) { K.antre.push({ a: a, p: p, ok: ok, gagal: gagal }); });
    janji.catch(function () { });
    siarkan('ubah'); setStatus(K.status === 'putus' ? 'putus' : 'menyimpan');
    if (K.status !== 'putus') setTimeout(kirim, 0); else simpanAntrean();
    return janji;
  }
  function kirim() {
    if (jalan || !K.antre.length || !Sesi.token) return;
    clearTimeout(tUlang); jalan = [];
    while (K.antre.length && jalan.length < 30) { jalan.push(K.antre.shift()); if (jalan[jalan.length - 1].p.berkas) break; }
    setStatus('menyimpan'); const paket = jalan;
    API.kirim('tulis', { ops: paket.map(function (o) { return { a: o.a, p: o.p }; }) }, { batas: 90000 }).then(function (r) {
      jalan = null; ulangKe = 0; const nyambung = r.vLama === K.v, tolak = paket.filter(function (o, i) { return !r.hasil[i].ok; });
      terapkanUbah(dasar, r.ubah); if (nyambung) K.v = r.v;
      if (tolak.length || K.antre.length || !nyambung) bangunUlang();
      else if (beda(r.ubah)) { terapkanUbah(K.T, r.ubah); K.rev++; siarkan('ubah'); } else terapkanUbah(K.T, r.ubah);
      paket.forEach(function (o, i) { const h = r.hasil[i]; if (h.ok) o.ok(); else o.gagal(new GalatApi(h.error.code, h.error.message, h.error.fields)); });
      simpanAntrean(); simpanCuplikan();
      if (K.antre.length) kirim(); else setStatus('tersimpan');
      if (!nyambung) segarkan();                                  // ada perubahan dari perangkat lain
    }, function (e) {
      K.antre = paket.concat(K.antre); jalan = null;              // tidak ada yang hilang: tetap tampil dan dikirim ulang
      if (e.code === 'AUTH_REQUIRED') { simpanAntrean(); return; }
      simpanAntrean(); const baru = K.status !== 'putus'; setStatus('putus'); if (baru) siarkan('status', 'putus-baru');
      K.pesan = e.message; tUlang = setTimeout(kirim, Math.min(60000, 5000 * Math.pow(2, ulangKe++)));
    });
  }
  /* balasan server biasanya sama dengan layar; gambar ulang hanya bila ada yang berbeda (misalnya ID berkas bukti) */
  function beda(u) {
    return Object.keys(u || {}).some(function (t) { return Object.keys(u[t]).some(function (k) { const a = u[t][k], b = K.T[t].get(k); if (!a || !b) return !!a !== !!b; return LOGIKA.SKEMA[t].some(function (c) { return c !== 'dibuat' && c !== 'diubah' && a[c] !== b[c]; }); }); });
  }

  /* BACA ulang di belakang layar. paksa = tombol Muat Ulang (server membaca langsung dari Sheets) */
  function segarkan(paksa) {
    if (memuat && !paksa) return memuat;
    const m = masa, j = API.kirim('boot', paksa ? { segar: true } : { v: K.v }).then(function (b) {
      memuat = null; K.waktu = Date.now();
      if (m !== masa || jalan || K.antre.length) { if (K.status === 'tersimpan') setTimeout(function () { segarkan(); }, 300); return false; }   // ada perubahan baru selama menunggu
      if (b.sama) return false;
      Sesi.me = b.me || Sesi.me; pasang(b); simpanCuplikan(); muatAntrean(); return true;
    }, function (e) { memuat = null; throw e; });
    memuat = j; return j;
  }

  /* ---------- cuplikan agar muat ulang (F5) langsung tampil ----------
   * Bawaan: sessionStorage (hilang saat aplikasi ditutup). Bila "Buka instan" dinyalakan di Pengaturan: localStorage perangkat ini. */
  let tCup = null;
  function simpanCuplikan() {
    clearTimeout(tCup);
    tCup = setTimeout(function () {
      if (!K.siap || !Sesi.token) return; const t = {};
      TAB.forEach(function (n) { const k = LOGIKA.SKEMA[n].filter(function (x) { return x !== 'diubah'; }); t[n] = { k: k, b: Array.from(dasar[n].values()).map(function (r) { return k.map(function (c) { return r[c] === undefined ? '' : r[c]; }); }) }; });
      const isi = { v: K.v, t: t }; Simpanan.taruh('data', isi, sessionStorage);
      if (Simpanan.ambil('instan')) Simpanan.taruh('data', isi); else Simpanan.buang('data');
    }, 700);
  }
  function pulihkan() {
    const c = Simpanan.ambil('data', sessionStorage) || (Simpanan.ambil('instan') ? Simpanan.ambil('data') : null); if (!c || !c.t || !c.t.Pos) return false;
    if (!(c.t.Pengaturan && c.t.Pengaturan.b.some(function (r) { return r[0] === 'versi_data'; }))) return false;   // salinan dari versi 1.0 (sebelum Tabungan & pekan diubah) tidak dipakai
    pasang(c); muatAntrean(); return true;
  }
  /* perubahan yang belum terkirim disimpan di perangkat sampai server menerimanya, lalu dihapus */
  function simpanAntrean() { const a = (jalan || []).concat(K.antre); if (!a.length) Simpanan.buang('antrean'); else Simpanan.taruh('antrean', a.map(function (o) { return { a: o.a, p: o.p }; })); }
  function muatAntrean() {
    const a = Simpanan.ambil('antrean'); if (!a || !a.length || K.antre.length) return;
    a.forEach(function (o) { K.antre.push({ a: o.a, p: o.p, ok: function () { }, gagal: function () { } }); });
    bangunUlang(); setStatus('menyimpan'); setTimeout(kirim, 0);
  }

  K.kosongkan = function () { clearTimeout(tUlang); clearTimeout(tCup); dasar = petaKosong(); K.T = petaKosong(); K.v = ''; K.siap = false; K.antre = []; jalan = null; K.rev++; K.status = 'tersimpan'; Simpanan.buang('data'); Simpanan.buang('data', sessionStorage); Simpanan.buang('antrean'); };
  K.saat = function (e, f) { pendengar[e].push(f); };
  K.x = function () { const h = H.hariIni(); if (idxRev !== K.rev || idx.hari !== h) { idx = H.indeks(K.T, h); idxRev = K.rev; } return idx; };   // dihitung ulang juga saat hari berganti (catatan terjadwal mulai terhitung)
  K.set = function (k, d) { const r = K.T.Pengaturan.get(k); return r && r.nilai !== '' ? r.nilai : d; };
  K.belumTerkirim = function () { return (jalan ? jalan.length : 0) + K.antre.length; };
  K.kirimSekarang = function () { ulangKe = 0; kirim(); };
  K.idBaru = function (h) { return h + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  K.pasang = function (b) { pasang(b); simpanCuplikan(); muatAntrean(); if (K.antre.length) setTimeout(kirim, 0); }; K.tulis = tulis; K.segarkan = segarkan; K.pulihkan = pulihkan; K.simpanCuplikan = simpanCuplikan;

  addEventListener('online', function () { K.kirimSekarang(); });
  addEventListener('pagehide', simpanAntrean);
  addEventListener('beforeunload', function (e) { if (K.antre.length || (jalan && K.status === 'putus')) { e.preventDefault(); e.returnValue = ''; } });
  return K;
})();
