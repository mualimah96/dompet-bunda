/* DOMPET BUNDA — awal.js: menentukan tampilan HP / Tablet / Laptop SEBELUM halaman digambar (tanpa kedip) */
var Layar = {
  pilihan: 'otomatis', kini: '',
  baca: function () { try { this.pilihan = JSON.parse(localStorage.getItem('dompetbunda_layar')) || 'otomatis'; } catch (e) { } return this.pilihan; },
  terapkan: function () {
    var h = document.documentElement, v = document.querySelector('meta[name=viewport]'), p = this.pilihan, fisik = Math.min(screen.width || innerWidth, 4000), kecil = fisik < 1000;
    /* pilihan yang lebih lebar dari layar asli → halaman diperkecil seperti "situs desktop" */
    v.setAttribute('content', kecil && p === 'laptop' ? 'width=1180, viewport-fit=cover' : kecil && p === 'tablet' && fisik < 700 ? 'width=800, viewport-fit=cover' : 'width=device-width, initial-scale=1, viewport-fit=cover');
    var w = h.clientWidth || innerWidth, l = p !== 'otomatis' ? p : w < 640 ? 'hp' : w < 1080 ? 'tablet' : 'laptop', ganti = this.kini !== l || h.dataset.pilihan !== p;
    this.kini = l; h.dataset.layar = l; h.dataset.pilihan = p; return ganti;
  },
  pilih: function (p) { this.pilihan = p; try { localStorage.setItem('dompetbunda_layar', JSON.stringify(p)); } catch (e) { } this.terapkan(); }
};
Layar.baca(); Layar.terapkan();
