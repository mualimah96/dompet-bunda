# Dompet Bunda

Aplikasi keuangan rumah tangga untuk satu pengguna: toples anggaran, target impian, goals tahunan, menu mingguan, daftar belanja, catatan harian, dan laporan bulanan.

- **Tampilan** (repository ini): HTML, CSS, dan JavaScript tanpa framework, dipasang di GitHub Pages sebagai PWA.
- **Server**: Google Apps Script sebagai REST API, data di Google Sheets, bukti kuliah di Google Drive milik pemilik.

Repository ini tidak berisi data atau rahasia. Yang perlu diisi hanya alamat server di `js/config.js`. Langkah lengkapnya ada di [PANDUAN-INSTALASI.md](PANDUAN-INSTALASI.md).

| Berkas | Isi |
| --- | --- |
| `js/logika.js` | aturan uang, sama persis dengan `Logika.gs` di server |
| `js/data.js` | hubungan ke server, antrean simpan, salinan data |
| `js/hitung.js` | saldo, laporan, catatan rutin |
| `js/ui.js`, `js/grafik.js` | komponen, pindah menu, grafik |
| `js/hal-*.js` | halaman |
| `sw.js`, `manifest.json` | PWA |

Font: Nunito (SIL Open Font License). Ikon: Material Symbols Rounded (Apache License 2.0).
