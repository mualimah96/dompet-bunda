/* =====================================================================
 * DOMPET BUNDA — ui.js: komponen layar, jendela, isian, dan pindah menu
 * ===================================================================== */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return s === null || s === undefined ? '' : String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var ik = function (n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
var tunda = function (f, ms) { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(function () { f.apply(null, a); }, ms); }; };

var UI = (function () {
  'use strict';
  /* ---------- potongan kecil ---------- */
  const tombol = function (teks, o) { o = o || {}; return '<button type="' + (o.kirim ? 'submit' : 'button') + '" class="btn ' + (o.k || '') + '"' + (o.a ? ' data-a="' + o.a + '"' : '') + (o.id ? ' data-id="' + esc(o.id) + '"' : '') + (o.x || '') + '>' + (o.i ? ik(o.i) : '') + (teks ? '<span>' + esc(teks) + '</span>' : '') + '</button>'; };
  const bulat = function (i, a, id, label, k) { return '<button type="button" class="bulat ' + (k || '') + '" data-a="' + a + '" data-id="' + esc(id) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + ik(i) + '</button>'; };
  const lencana = function (t, w) { return '<span class="lencana w-' + (w || 'ungu') + '">' + esc(t) + '</span>'; };
  const medali = function (i, w, k) { return '<span class="medali w-' + w + ' ' + (k || '') + '">' + ik(i) + '</span>'; };
  const batang = function (p, w) { return '<div class="batang"><i class="b-' + (w || 'biru') + '" style="transform:scaleX(' + Math.max(0, Math.min(1, p / 100)) + ')"></i></div>'; };
  const kosong = function (i, judul, sub, aksi) { return '<div class="kosong">' + medali(i, 'ungu', 'besar') + '<b>' + esc(judul) + '</b>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + (aksi || '') + '</div>'; };
  const kepala = function (judul, sub, aksi, balik) { return '<header class="kepala">' + (balik ? '<a class="bulat garis" href="' + balik + '" aria-label="Kembali">' + ik('arrow_back') + '</a>' : '') + '<div class="kepala-t"><h1>' + judul + '</h1><p>' + sub + '</p></div>' + (aksi ? '<div class="kepala-a">' + aksi + '</div>' : '') + '</header>'; };

  /* ---------- isian ---------- */
  const ops = function (d, v) { return d.map(function (o) { return o.grup ? '<optgroup label="' + esc(o.grup) + '">' + ops(o.isi, v) + '</optgroup>' : '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
  const kolom = function (nama, label, isi, k) { return '<div class="kolom ' + (k || '') + '" data-k="' + nama + '"><label for="f-' + nama + '">' + esc(label) + '</label>' + isi + '<p class="galat" id="g-' + nama + '" role="alert"></p></div>'; };
  const isian = function (nama, label, v, o) { o = o || {}; return kolom(nama, label, '<input class="inp" id="f-' + nama + '" name="' + nama + '" type="' + (o.t || 'text') + '" value="' + esc(v) + '" aria-describedby="g-' + nama + '" autocomplete="off"' + (o.x || '') + '>', o.k); };
  const isianUang = function (nama, label, v, o) { o = o || {}; return isian(nama, label, v ? H.rp(v) : '', { x: ' inputmode="numeric" data-uang' + (o.minus ? '="minus"' : '') + ' placeholder="Rp0"' + (o.x || ''), k: o.k }); };
  const pilihan = function (nama, label, daftar, v, o) { o = o || {}; return kolom(nama, label, '<div class="pilih"><select class="inp" id="f-' + nama + '" name="' + nama + '" aria-describedby="g-' + nama + '"' + (o.x || '') + '>' + ops(daftar, v) + '</select>' + ik('chevron_right') + '</div>', o.k); };
  const saring = function (nama, label, daftar, v, i) { return '<div class="pilih saring">' + (i ? ik(i, 'kiri') : '') + '<select class="inp" data-f="' + nama + '" id="s-' + nama + '" aria-label="' + esc(label) + '">' + ops(daftar, v) + '</select>' + ik('chevron_right') + '</div>'; };
  const cari = function (v, ket) { return '<div class="cari">' + ik('search') + '<input class="inp" type="search" data-f="q" id="s-q" value="' + esc(v) + '" placeholder="' + esc(ket) + '" aria-label="' + esc(ket) + '" autocomplete="off"></div>'; };

  function angka(s) { s = String(s); const n = Number(s.replace(/\D/g, '').slice(0, 13)); return s.replace(/\D/g, '') === '' ? '' : /^\s*(-|Rp-)/.test(s) ? -n : n; }
  /* "1500000" → "Rp1.500.000" sambil diketik, posisi kursor tetap */
  function rapikanUang(el) {
    const v = el.value, minus = el.dataset.uang === 'minus' && /^\s*(-|Rp-)/.test(v), kanan = v.slice(el.selectionEnd || v.length).replace(/\D/g, '').length, n = angka(v);
    el.value = n === '' ? (minus ? '-' : '') : (minus ? '-' : '') + 'Rp' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    let i = el.value.length, sisa = kanan; while (sisa > 0 && i > 0) { i--; if (/\d/.test(el.value[i])) sisa--; }
    if (document.activeElement === el) try { el.setSelectionRange(i, i); } catch (e) { }
  }
  document.addEventListener('input', function (e) { const t = e.target; if (t.dataset && t.dataset.uang !== undefined) rapikanUang(t); const k = t.closest && t.closest('.kolom.salah'); if (k) { k.classList.remove('salah'); $('.galat', k).textContent = ''; } });
  document.addEventListener('focusin', function (e) { const t = e.target; if (t.dataset && t.dataset.uang !== undefined && t.value) setTimeout(function () { try { t.select(); } catch (x) { } }, 0); });

  function baca(form) { const o = {}; $$('[name]', form).forEach(function (i) { if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type !== 'file') o[i.name] = i.dataset.uang !== undefined ? angka(i.value) : i.value; }); return o; }
  function tandai(form, kolom) {
    let satu = null; $$('.kolom.salah', form).forEach(function (k) { k.classList.remove('salah'); });
    Object.keys(kolom || {}).forEach(function (n) { const k = $('.kolom[data-k="' + n + '"]', form); if (!k) return; k.classList.add('salah'); $('.galat', k).textContent = kolom[n]; satu = satu || k; });
    if (satu) { const i = $('input,select,textarea', satu); if (i) i.focus({ preventScroll: true }); satu.scrollIntoView({ block: 'center' }); } return !!satu;
  }

  /* ---------- pesan singkat ---------- */
  function toast(pesan, jenis, aksi) {
    const w = $('#toast'), el = document.createElement('div'); el.className = 'toast ' + (jenis || 'ok'); el.setAttribute('role', jenis === 'gagal' ? 'alert' : 'status');
    el.innerHTML = ik(jenis === 'gagal' ? 'warning' : 'check_circle') + '<span>' + esc(pesan) + '</span>' + (aksi ? '<button type="button" class="toast-a">' + esc(aksi.t) + '</button>' : '') + '<button type="button" class="toast-x" aria-label="Tutup pesan">' + ik('close') + '</button>';
    const tutup = function () { if (el.dataset.x) return; el.dataset.x = 1; el.classList.add('pergi'); setTimeout(function () { el.remove(); if (!w.children.length && w.hidePopover) try { w.hidePopover(); } catch (e) { } }, 200); };
    if (aksi) $('.toast-a', el).onclick = function () { tutup(); aksi.f(); }; $('.toast-x', el).onclick = tutup;
    while (w.children.length > 1) w.firstChild.remove();
    w.appendChild(el); if (w.showPopover) try { w.hidePopover(); w.showPopover(); } catch (e) { try { w.showPopover(); } catch (x) { } }
    setTimeout(tutup, jenis === 'gagal' ? 7000 : aksi ? 6000 : 2600);
  }

  /* ---------- jendela (dialog bawaan browser: fokus terjaga, Esc menutup, tombol Kembali HP menutup jendela, bukan halaman) ---------- */
  const tumpuk = []; let abaikan = 0;
  addEventListener('popstate', function () { if (abaikan) { abaikan--; return; } if (history.state && history.state.jendela) return; if (tumpuk.length) tumpuk[tumpuk.length - 1].tutup(null, true); });
  function rapikanRiwayat() { setTimeout(function () { if (!tumpuk.length && history.state && history.state.jendela) { abaikan++; history.back(); } }, 0); }
  function jendela(o) {
    const d = document.createElement('dialog'), asal = document.activeElement; d.className = 'jendela ' + (o.k || ''); d.setAttribute('aria-labelledby', 'jd');
    d.innerHTML = '<form class="jd" novalidate><div class="jd-kepala"><button type="button" class="bulat jd-balik" data-tutup aria-label="Kembali">' + ik('arrow_back') + '</button><div><h2 id="jd">' + esc(o.judul) + '</h2>' + (o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '</div><button type="button" class="bulat jd-x" data-tutup aria-label="Tutup">' + ik('close') + '</button></div><div class="jd-isi">' + o.isi + '</div>' + (o.kaki === '' ? '' : '<div class="jd-kaki">' + (o.kaki || '') + '</div>') + '</form>';
    document.body.appendChild(d);
    const api = {
      el: d, form: $('form', d),
      tutup: function (v, dariKembali) {
        if (api.usai) return; api.usai = true; tumpuk.splice(tumpuk.indexOf(api), 1); d.classList.add('pergi');
        setTimeout(function () { d.close(); d.remove(); if (asal && asal.isConnected) try { asal.focus({ preventScroll: true }); } catch (e) { } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160);
        if (!dariKembali) rapikanRiwayat(); if (o.saatTutup) o.saatTutup(v);
      }
    };
    d.addEventListener('cancel', function (e) { e.preventDefault(); api.tutup(); });
    d.addEventListener('mousedown', function (e) { if (e.target === d && !$$('input,textarea', d).some(function (i) { return i.type !== 'radio' && i.type !== 'checkbox' && i.type !== 'file' && i.value !== i.defaultValue; })) api.tutup(); });   // isian yang sudah diketik tidak hilang karena salah ketuk
    d.addEventListener('click', function (e) { const t = e.target.closest('[data-tutup]'); if (t) return api.tutup(); const a = e.target.closest('[data-a]'); if (a && o.aksi && o.aksi[a.dataset.a]) o.aksi[a.dataset.a](a, api, e); });
    api.form.addEventListener('submit', function (e) { e.preventDefault(); if (!api.usai && o.kirim) o.kirim(baca(api.form), api, e.submitter); });
    tumpuk.push(api); if (!(history.state && history.state.jendela)) history.pushState({ jendela: 1 }, '');
    d.showModal(); if (o.saatBuka) o.saatBuka(api);
    const f = $('[data-fokus]', d); if (f && Layar.kini !== 'hp') f.focus(); else if (!f || Layar.kini === 'hp') { const j = $('#jd', d); j.tabIndex = -1; j.focus({ preventScroll: true }); }
    return api;
  }
  function tanya(o) {
    return new Promise(function (ok) { jendela({ judul: o.judul, k: 'kecil', isi: '<div class="tanya">' + medali(o.i || 'delete_forever', o.aman ? 'ungu' : 'merah', 'besar') + '<p>' + esc(o.pesan) + '</p></div>', kaki: tombol('Batal', { k: 'lembut', x: ' data-tutup' }) + tombol(o.ya || 'Ya, Hapus', { k: o.aman ? 'utama' : 'bahaya', kirim: 1 }), kirim: function (v, j) { j.tutup(true); }, saatTutup: function (v) { ok(v === true); } }); });
  }
  /* Simpan dari jendela isian: langsung tampil di layar; bila server menolak, jendela dibuka lagi dengan isian yang sama */
  function simpan(j, aksi, p, o) {
    o = o || {}; let janji;
    try { janji = Toko.tulis(aksi, p); } catch (e) { if (!e.code) throw e; if (!(e.fields && tandai(j.form, e.fields))) toast(e.message, 'gagal'); return false; }
    j.tutup(true);
    janji.then(function () { if (o.pesan !== '') toast(o.pesan || 'Tersimpan.'); }, function (e) { toast(e.message, 'gagal'); if (o.buka) { const n = o.buka(p); if (n && e.fields) tandai(n.form, e.fields); } });
    return true;
  }
  /* Perubahan sekali klik (centang, hapus, urutkan) */
  function langsung(aksi, p, pesan) { let j; try { j = Toko.tulis(aksi, p); } catch (e) { if (!e.code) throw e; toast(e.message, 'gagal'); return false; } j.then(function () { if (pesan) toast(pesan); }, function (e) { toast(e.message, 'gagal'); }); return true; }

  return { tombol: tombol, bulat: bulat, lencana: lencana, medali: medali, batang: batang, kosong: kosong, kepala: kepala, ops: ops, kolom: kolom, isian: isian, isianUang: isianUang, pilihan: pilihan, saring: saring, cari: cari, angka: angka, baca: baca, tandai: tandai, toast: toast, jendela: jendela, tanya: tanya, simpan: simpan, langsung: langsung, adaJendela: function () { return tumpuk.length > 0; }, tutupSemua: function () { tumpuk.slice().forEach(function (a) { a.tutup(); }); } };
})();

/* ---------- Penyaring periode & daftar bertahap (dipakai semua daftar) ---------- */
var Saring = {
  periode: function (v, opsi) {                                   // semua waktu · per tahun · per bulan · rentang tanggal
    const kini = H.hariIni().slice(0, 7), th = {}, bl = H.daftarBulan(Toko.x(), kini); bl.forEach(function (b) { (th[b.slice(0, 4)] = th[b.slice(0, 4)] || []).push([b, H.bln(b)]); });
    const d = [['semua', 'Semua waktu'], ['rentang', 'Pilih rentang tanggal…']].concat(Object.keys(th).sort().reverse().map(function (y) { return { grup: y, isi: [['Y' + y, 'Sepanjang ' + y]].concat(th[y]) }; }));
    return UI.saring('periode', 'Periode', d, v.periode, 'calendar_month') + (v.periode === 'rentang' ? '<div class="rentang"><input class="inp" type="date" id="s-dari" data-f="dari" value="' + esc(v.dari || '') + '" aria-label="Dari tanggal"><span>s.d.</span><input class="inp" type="date" id="s-sampai" data-f="sampai" value="' + esc(v.sampai || '') + '" aria-label="Sampai tanggal"></div>' : '') + (opsi || '');
  },
  cocok: function (v, t) { const p = v.periode; if (!p || p === 'semua') return true; if (p === 'rentang') return (!v.dari || t >= v.dari) && (!v.sampai || t <= v.sampai); return p[0] === 'Y' ? t.slice(0, 4) === p.slice(1) : t.slice(0, 7) === p; },
  kata: function (q) { const k = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); return function (s) { if (!k.length) return true; s = s.toLowerCase(); return k.every(function (x) { return s.indexOf(x) >= 0; }); }; },
  bulan: function (v) { const kini = H.hariIni().slice(0, 7), th = {}; H.daftarBulan(Toko.x(), kini).forEach(function (b) { (th[b.slice(0, 4)] = th[b.slice(0, 4)] || []).push([b, H.bln(b)]); }); const y = Object.keys(th).sort().reverse(); return UI.saring('bulan', 'Pilih bulan', y.length > 1 ? y.map(function (t) { return { grup: t, isi: th[t] }; }) : th[y[0]], v, 'calendar_month'); },
  reset: function () { return UI.tombol('Reset Filter', { k: 'lembut', i: 'filter_alt_off', a: 'reset' }); }
};

/* ---------- Pindah menu: digambar langsung dari data di layar ---------- */
var St = { bulan: '' };                                          // bulan terpilih dipakai bersama Dashboard, Toples, Laporan
var Router = (function () {
  const HAL = {}; let kini = null, isi = null;
  function urai() { const s = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); return { id: HAL[s[0]] ? s[0] : 'dashboard', arg: s[1] || '' }; }
  function gambar(baru) {
    const w0 = $('#isi'); if (!Toko.siap || !w0) return; if (w0 !== isi) { isi = w0; kini = null; }          // kerangka baru setelah masuk ulang
    const r = urai(), h = HAL[r.id], pindah = baru || !kini || kini.id !== r.id || kini.arg !== r.arg;
    const jaga = pindah ? null : simpanIsian(); if (pindah && kini && HAL[kini.id].pergi) HAL[kini.id].pergi();
    kini = r; if (pindah && h.masuk) h.masuk(r.arg);
    const g = window.scrollY, w = document.createElement('div'); w.className = 'hal hal-' + r.id + (pindah ? ' masuk' : ''); w.innerHTML = h.gambar(r.arg);
    isi.replaceChildren(w); isi.removeAttribute('aria-busy');
    if (h.setelah) h.setelah(w, r.arg); if (jaga) pulihkanIsian(jaga); window.scrollTo(0, pindah ? 0 : g);
    if (pindah) { document.title = (h.judul || 'Dompet Bunda') + ' — Dompet Bunda'; const m = h.menu || r.id; $$('[data-menu]').forEach(function (a) { const y = a.dataset.menu === m || (a.dataset.menu === 'lainnya' && !$('.bawah [data-menu="' + m + '"]')); a.classList.toggle('aktif', y); if (y) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  }
  /* saat data berubah ketika pengguna sedang mengetik: isian yang belum disimpan, fokus, dan kursor tetap */
  function simpanIsian() { const a = document.activeElement, o = { f: a && a.id && isi.contains(a) ? a.id : '', v: {} }; if (o.f) try { o.s = [a.selectionStart, a.selectionEnd]; } catch (e) { } $$('input[id],textarea[id]', isi).forEach(function (i) { if (i.type !== 'checkbox' && i.type !== 'radio' && i.value !== i.defaultValue) o.v[i.id] = i.value; }); return o; }
  function pulihkanIsian(o) { Object.keys(o.v).forEach(function (id) { const i = document.getElementById(id); if (i && i.dataset.f === undefined) i.value = o.v[id]; }); if (o.f) { const i = document.getElementById(o.f); if (i) { i.focus({ preventScroll: true }); if (o.s && o.s[0] !== null) try { i.setSelectionRange(o.s[0], o.s[1]); } catch (e) { } } } }
  function bagian(n) { const e = $('[data-bagian="' + n + '"]', isi), h = HAL[kini.id]; if (e && h.bagian[n]) { e.innerHTML = h.bagian[n](kini.arg); } }
  function ke(h) { if (history.state && history.state.jendela) location.replace(h); else location.hash = h; }

  addEventListener('hashchange', function () { gambar(); });
  document.addEventListener('click', function (e) {
    const l = e.target.closest('a[href^="#/"]'); if (l && UI.adaJendela()) { e.preventDefault(); const h = l.getAttribute('href'); ke(h); UI.tutupSemua(); return; }
    const t = e.target.closest('[data-a]'); if (!t || t.closest('dialog')) return; const a = t.dataset.a, h = kini && HAL[kini.id];
    const f = (h && isi.contains(t) && h.aksi && h.aksi[a]) || Aksi[a]; if (f) f(t, e);
  });
  const ubahSaring = function (e) {
    const t = e.target; if (!t.dataset || t.dataset.f === undefined || !isi || !isi.contains(t)) return; const h = HAL[kini.id];
    if (e.type === 'input' && t.type !== 'search') return; if (e.type === 'change' && t.type === 'search') return;
    h.saring(t.dataset.f, t.value, t);
  };
  document.addEventListener('input', ubahSaring); document.addEventListener('change', function (e) { ubahSaring(e); const t = e.target, h = kini && HAL[kini.id]; if (h && h.ubah && isi.contains(t) && t.dataset.u !== undefined) h.ubah(t.dataset.u, t); });
  return { daftar: function (id, h) { HAL[id] = h; }, gambar: gambar, bagian: bagian, ke: ke, kini: function () { return kini; } };
})();
var Aksi = {};                                                    // aksi umum yang bisa dipanggil dari halaman mana pun
