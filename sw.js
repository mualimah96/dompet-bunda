/* DOMPET BUNDA — sw.js: menyimpan BERKAS APLIKASI saja agar terbuka instan.
 * Data keuangan dan permintaan ke Apps Script tidak pernah disimpan di sini.
 * Setiap kali mengubah berkas tampilan: naikkan VERSI di sini dan ?v= di index.html. */
const VERSI = '1.1.0', NAMA = 'dompet-bunda-' + VERSI, V = '?v=' + VERSI;
const INTI = ['./', './index.html', './css/style.css' + V, './js/awal.js' + V, './js/ikon.js' + V, './js/logika.js' + V, './js/hitung.js' + V, './js/data.js' + V, './js/ui.js' + V, './js/grafik.js' + V, './js/hal-rencana.js' + V, './js/hal-transaksi.js' + V, './js/hal-dashboard.js' + V, './js/hal-dapur.js' + V, './js/hal-laporan.js' + V, './js/hal-pengaturan.js' + V, './js/app.js' + V, './fonts/nunito.woff2', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAMA).then(function (c) { return c.addAll(INTI.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('dompet-bunda-') === 0 && n !== NAMA; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;                                 // server & tombol Google langsung ke jaringan
  if (u.pathname.slice(-13) === '/js/config.js') { e.respondWith(jaringanDulu(r)); return; }      // alamat server selalu yang terbaru
  if (r.mode === 'navigate') { e.respondWith(jaringanDulu(r, './index.html')); return; }
  e.respondWith(caches.match(r).then(function (ada) { return ada || fetch(r).then(function (b) { if (b.ok) { const s = b.clone(); caches.open(NAMA).then(function (c) { c.put(r, s); }); } return b; }); }));
});
/* halaman: jaringan paling lama 2,5 detik, setelah itu memakai simpanan agar tetap terbuka saat sinyal lemah */
function jaringanDulu(r, cadangan) {
  const simpan = function () { return caches.match(cadangan || r, { ignoreSearch: true }); };
  return new Promise(function (ok) {
    let usai = false; const t = setTimeout(function () { simpan().then(function (s) { if (s && !usai) { usai = true; ok(s); } }); }, 2500);
    fetch(r).then(function (b) { clearTimeout(t); if (b.ok) { const s = b.clone(); caches.open(NAMA).then(function (c) { c.put(cadangan || r, s); }); } if (!usai) { usai = true; ok(b); } }, function () { clearTimeout(t); simpan().then(function (s) { if (!usai) { usai = true; ok(s || Response.error()); } }); });
  });
}
