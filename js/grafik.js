/* =====================================================================
 * DOMPET BUNDA — grafik.js: donat, garis, dan batang (SVG buatan sendiri, tanpa pustaka)
 * ===================================================================== */
var W_ISI = { pink: '#FFD3E2', kuning: '#FFE9A3', biru: '#CFE3FF', mint: '#CDEFD9', lavender: '#DCCBFA', persik: '#FFD8BD', toska: '#B9E6E6', anggrek: '#F3CBF0', abu: '#E4DEEE' };
var W_TUA = { pink: '#A83260', kuning: '#7A5300', biru: '#1F4E8C', mint: '#1E6B43', lavender: '#5B3E9A', persik: '#8F4A17', toska: '#0F5F63', anggrek: '#84307E', abu: '#685681' };

var Grafik = (function () {
  'use strict';
  /* ---------- donat ---------- */
  function potongan(l, maks) {                                    // pos terbesar + "Lainnya"; warna mengikuti pos, bukan peringkat
    const p = l.potongan; if (p.length <= maks) return p.map(function (x) { return { nama: x.nama, warna: x.warna, n: x.aktual }; });
    const a = p.slice(0, maks - 1).map(function (x) { return { nama: x.nama, warna: x.warna, n: x.aktual }; }); a.push({ nama: 'Lainnya', warna: 'abu', n: p.slice(maks - 1).reduce(function (s, x) { return s + x.aktual; }, 0) }); return a;
  }
  function busur(cx, cy, r, a, b) { const t = function (x) { return (cx + r * Math.sin(x)).toFixed(2) + ' ' + (cy - r * Math.cos(x)).toFixed(2); }; return 'M' + t(a) + 'A' + r + ' ' + r + ' 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + t(b); }
  function donat(d, total) {
    const R = 61, celah = d.length > 1 ? .035 : 0; let a = 0, s = '';
    d.forEach(function (x) { const f = x.n / total * Math.PI * 2, b = a + f, ket = esc(x.nama) + '|' + H.rp(x.n) + ' · ' + Math.round(x.n / total * 100) + '%'; const z = Math.min(celah, f / 3); s += d.length === 1 ? '<circle cx="74" cy="74" r="' + R + '" fill="none" stroke="' + W_ISI[x.warna] + '" stroke-width="25" data-tip="' + ket + '"/>' : '<path d="' + busur(74, 74, R, a + z / 2, b - z / 2) + '" fill="none" stroke="' + W_ISI[x.warna] + '" stroke-width="25" data-tip="' + ket + '"/>'; a = b; });
    return '<div class="donat"><svg viewBox="0 0 148 148" role="img" aria-label="Pembagian pengeluaran per pos">' + s + '</svg><div><b>' + H.rpr(total, 2) + '</b><span>Total Keluar</span></div></div>';
  }
  function donatLegenda(l, maks) {
    if (!l.keluar) return UI.kosong('shopping_cart', 'Belum ada pengeluaran', 'Pengeluaran ' + H.bln(l.bulan) + ' akan tampil di sini.');
    const d = potongan(l, maks || 6);
    return '<div class="donat-w">' + donat(d, l.keluar) + '<ul class="legenda">' + d.map(function (x) { return '<li><i style="background:' + W_ISI[x.warna] + ';border-color:' + W_TUA[x.warna] + '"></i><span>' + esc(x.nama) + '</span><b><span class="rp">' + H.rp(x.n) + ' · </span>' + Math.round(x.n / l.keluar * 100) + '%</b></li>'; }).join('') + '</ul></div>';
  }

  /* ---------- skala sumbu yang enak dibaca ---------- */
  function skala(maks) { if (maks <= 0) return [0, 1]; const k = maks / 4, p = Math.pow(10, Math.floor(Math.log10(k))), l = [1, 2, 2.5, 5, 10].filter(function (x) { return x * p >= k; })[0] * p, o = []; for (let i = 0; ; i++) { o.push(l * i); if (l * i >= maks) return o; } }

  /* ---------- garis: pengeluaran kumulatif bulan ini vs bulan lalu ---------- */
  function garis(el, k) {
    const w = Math.max(260, el.clientWidth), h = el.clientHeight || 190, ki = 42, ka = 12, at = 16, ba = 22, n = Math.max(k.dulu.length, L31(k.bulan)), s = skala(Math.max(k.ini[k.ini.length - 1] || 0, k.dulu[k.dulu.length - 1] || 0)), m = s[s.length - 1];
    const X = function (i) { return ki + (w - ki - ka) * i / (n - 1); }, Y = function (v) { return h - ba - (h - at - ba) * v / m; }, jalur = function (a) { return a.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''); };
    const ax = X(k.akhir - 1), ticks = [1, 10, 20, n].filter(function (t) { return !k.berjalan || Math.abs(t - k.akhir) > 2 || t === k.akhir; }); if (k.berjalan && ticks.indexOf(k.akhir) < 0) ticks.push(k.akhir);
    el.innerHTML = '<svg width="' + w + '" height="' + h + '" role="img" aria-label="Pengeluaran kumulatif ' + H.bln(k.bulan) + ' dibanding ' + H.bln(k.lalu) + '">' +
      s.map(function (v) { return '<line class="gr" x1="' + ki + '" x2="' + (w - ka) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (ki - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v ? H.ringkas(v) : '0') + '</text>'; }).join('') +
      ticks.map(function (t) { return '<text x="' + X(t - 1) + '" y="' + (h - 5) + '" text-anchor="middle">' + t + '</text>'; }).join('') +
      '<path d="' + jalur(k.ini) + 'L' + ax + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(0) + 'Z" fill="#FFD3E2" opacity=".55"/><path d="' + jalur(k.dulu) + '" class="g-dulu"/><path d="' + jalur(k.ini) + '" class="g-ini"/>' +
      (k.berjalan ? '<line x1="' + ax + '" x2="' + ax + '" y1="' + at + '" y2="' + (h - ba) + '" class="g-kini"/><text x="' + (ax > w - 70 ? ax - 6 : ax + 6) + '" y="' + (at + 4) + '" text-anchor="' + (ax > w - 70 ? 'end' : 'start') + '" class="tebal">Hari ini</text>' : '') +
      '<g class="g-sorot" hidden><line y1="' + at + '" y2="' + (h - ba) + '"/><circle r="5" class="t-ini"/><circle r="4" class="t-dulu"/></g><rect x="' + ki + '" y="0" width="' + (w - ki - ka) + '" height="' + h + '" fill="transparent" class="g-tangkap"/></svg>';
    const sor = $('.g-sorot', el), tang = $('.g-tangkap', el);
    const gerak = function (e) {
      const r = tang.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1)))), a = k.ini[i], b = k.dulu[i];
      sor.removeAttribute('hidden'); const ln = $('line', sor); ln.setAttribute('x1', X(i)); ln.setAttribute('x2', X(i));
      [['.t-ini', a], ['.t-dulu', b]].forEach(function (z) { const c = $(z[0], sor); if (z[1] === undefined) c.setAttribute('hidden', ''); else { c.removeAttribute('hidden'); c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(z[1])); } });
      Tip.buka(e.clientX, r.top, 'Tanggal ' + (i + 1), [a !== undefined ? H.blnPendek(k.bulan) + ': ' + H.rp(a) : '', b !== undefined ? H.blnPendek(k.lalu) + ': ' + H.rp(b) : ''].filter(Boolean));
    };
    tang.addEventListener('pointermove', gerak); tang.addEventListener('pointerdown', gerak); tang.addEventListener('pointerleave', function () { sor.setAttribute('hidden', ''); Tip.tutup(); });
  }
  function L31(b) { return LOGIKA.hariDalamBulan(b); }

  /* ---------- batang: pemasukan vs pengeluaran per bulan ---------- */
  function batang(el, d, aktif) {
    const w = Math.max(260, el.clientWidth), h = el.clientHeight || 190, ba = 24, at = 22, m = Math.max.apply(null, d.map(function (x) { return Math.max(x.masuk, x.keluar); }).concat(1)), g = w / d.length, lb = Math.min(24, g / 2 - 5), Y = function (v) { return (h - at - ba) * v / m; };
    const satu = function (x, v, k, ket, t) { const y = Math.max(v ? 3 : 0, Y(v)); return '<rect x="' + x + '" y="' + (h - ba - y) + '" width="' + lb + '" height="' + y + '" rx="' + Math.min(5, y / 2) + '" class="' + k + '"/>' + (v ? '<text x="' + (x + lb / 2) + '" y="' + (h - ba - y - 5) + '" text-anchor="middle" class="nilai">' + H.ringkas(v) + '</text>' : ''); };
    el.innerHTML = '<svg width="' + w + '" height="' + h + '" role="img" aria-label="Pemasukan dan pengeluaran enam bulan"><line class="gr" x1="0" x2="' + w + '" y1="' + (h - ba) + '" y2="' + (h - ba) + '"/>' + d.map(function (x, i) {
      const c = g * i + g / 2; return '<g data-tip="' + H.bln(x.b) + '|Masuk ' + H.rp(x.masuk) + '|Keluar ' + H.rp(x.keluar) + '"><rect x="' + g * i + '" y="0" width="' + g + '" height="' + h + '" fill="transparent"/>' + satu(c - lb - 2, x.masuk, 'b-masuk') + satu(c + 2, x.keluar, 'b-keluar') + '<text x="' + c + '" y="' + (h - 6) + '" text-anchor="middle"' + (x.b === aktif ? ' class="tebal"' : '') + '>' + H.blnPendek(x.b) + '</text></g>';
    }).join('') + '</svg>';
  }

  /* ---------- keterangan saat disentuh / disorot ---------- */
  const Tip = {
    el: null,
    buka: function (x, y, judul, baris) { const t = this.el || (this.el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tip' }))); t.replaceChildren(); [judul].concat(baris).forEach(function (s, i) { const d = document.createElement(i ? 'span' : 'b'); d.textContent = s; t.appendChild(d); }); t.hidden = false; const l = t.offsetWidth; t.style.transform = 'translate(' + Math.max(8, Math.min(document.documentElement.clientWidth - l - 8, x - l / 2)) + 'px,' + Math.max(8, y - t.offsetHeight - 6) + 'px)'; },
    tutup: function () { if (this.el) this.el.hidden = true; }
  };
  const sorot = function (e) { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { if (!e.target.closest || !e.target.closest('.g-tangkap')) Tip.tutup(); return; } const p = t.dataset.tip.split('|'); Tip.buka(e.clientX, Math.min(e.clientY, t.getBoundingClientRect().top + 30), p[0], p.slice(1)); };
  document.addEventListener('pointermove', sorot, { passive: true }); document.addEventListener('pointerdown', sorot, { passive: true }); addEventListener('scroll', function () { Tip.tutup(); }, { passive: true });

  return { donatLegenda: donatLegenda, potongan: potongan, garis: garis, batang: batang, skala: skala };
})();
