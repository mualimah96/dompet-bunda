# Panduan Pasang Dompet Bunda v1.1.0

Perkiraan waktu 45 menit, dikerjakan di laptop. Pakai **akun Google yang akan menjadi pemilik aplikasi**: spreadsheet, folder bukti, dan izin masuk mengikuti akun ini.

## A. Backend (Google Apps Script)

1. Buka <https://script.google.com/home/projects/create>, beri nama **Dompet Bunda Backend**.
2. **⚙ Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Tempel 6 berkas backend. `appsscript.json` dan `Kode.gs` sudah ada (cukup ganti isinya; bila bernama `Code.gs`, ganti nama menjadi `Kode`). Empat lainnya dibuat baru lewat **+ → Skrip**: `Mesin`, `Auth`, `Logika`, `Setup`. Simpan semuanya.
4. Buka `Setup.gs`, pilih fungsi **setupAppEnvironment** → **Jalankan** → **Tinjau izin** → pilih akun → **Lanjutan** → **Buka … (tidak aman)** → **Izinkan**. Peringatan itu wajar karena aplikasinya buatan sendiri. Tunggu log menulis **✅ Setup selesai**.
5. **Deploy → Deployment baru → Aplikasi web**. Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Salin URL yang berakhiran `/exec`.
6. Buka URL itu di tab baru. Berhasil bila tampil `{"ok":true,...`.

> Akses "Siapa saja" diperlukan agar GitHub Pages bisa menghubungi server. Data tetap tertutup: setiap permintaan ditolak kecuali membawa sesi dari satu email pemilik.

## B. Frontend (GitHub Pages)

1. Ekstrak `dompet-bunda.zip`. Folder hasil ekstrak yang **langsung berisi `index.html`** adalah folder kerja. Di folder inilah `git init` dijalankan.
2. Buka `js/config.js` dengan Notepad, ganti alamatnya dengan URL `/exec`.
3. Buat repository **Public** bernama `dompet-bunda` di <https://github.com/new>, tanpa README.
4. Buka PowerShell di folder kerja (ketik `powershell` di kolom alamat File Explorer), lalu jalankan satu per satu:

   ```
   git init
   git add .
   git commit -m "Dompet Bunda v1.1.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/dompet-bunda.git
   git push -u origin main
   ```

   Bila diminta password, gunakan Personal Access Token (centang **repo**) dari <https://github.com/settings/tokens>.
5. Di GitHub: **Settings → Pages** → Source **Deploy from a branch** → **main** dan **/ (root)** → **Save**. Tunggu 1–2 menit. Alamatnya `https://USERNAME.github.io/dompet-bunda/`.

## C. Login Google

1. Buat proyek di <https://console.cloud.google.com/projectcreate>.
2. **Google Auth Platform → Branding → Get started**: isi nama aplikasi dan email, Audience **External**, lalu di menu **Audience** klik **Publish app**.
3. **Clients → Create client → Web application**:
   - Authorized JavaScript origins: `https://USERNAME.github.io` (tanpa garis miring di akhir)
   - Authorized redirect URIs: `https://USERNAME.github.io/dompet-bunda/` (dengan garis miring di akhir)
4. Salin **Client ID**. Di Apps Script: **⚙ Setelan proyek → Properti Skrip → Edit**, tempel ke `GOOGLE_CLIENT_ID`, simpan. Tidak perlu deploy ulang.

## D. Masuk pertama

1. Buka alamat situs → **Masuk dengan Google** memakai akun pemilik.
2. **Pengaturan**: isi saldo awal, anggaran tiap pos, sumber pemasukan, dan nama panggilan → **Simpan Perubahan**.
3. Alokasi otomatis pertama berjalan tanggal 1 bulan berikutnya. Untuk mengisi toples bulan ini juga, klik **Alokasikan …** di kartu pos.

## E. Pasang di HP

- **Android (Chrome):** menu ⋮ → **Instal aplikasi**.
- **iPhone/iPad (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.

## Memperbarui dari v1.0.0 ke v1.1.0

Data yang sudah ada tetap dipakai. Kerjakan berurutan dalam satu waktu:

1. **Backend:** di Apps Script, ganti isi keenam berkas dengan versi baru (Salin isi → Ctrl+A → Ctrl+V → Ctrl+S), lalu **Deploy → Kelola deployment → ✏ → Versi: Versi baru → Deploy**. URL `/exec` tetap sama, jadi `js/config.js` tidak perlu diubah.
2. **Frontend:** ekstrak `dompet-bunda.zip` yang baru, salin semua isinya **kecuali `js/config.js`** ke folder kerja lama (timpa), lalu `git add .` → `git commit -m "Dompet Bunda v1.1.0"` → `git push`.
3. Buka aplikasi. Saat pertama dibuka, server menyesuaikan data sekali secara otomatis:
   - toples Tabungan dihapus; isinya menjadi setoran Tabungan, pengeluarannya menjadi penarikan, saldo awalnya tetap;
   - daftar belanja pindah ke pekan Minggu–Sabtu, centang Goals ikut pekan barunya.
4. Bila tampilan masih versi lama, tekan **Ctrl+Shift+R** di laptop, atau tutup aplikasi di HP lalu buka lagi.

## Memperbarui (umum)

- **Tampilan:** ganti berkas, naikkan `VERSI` di `sw.js` dan semua `?v=` di `index.html`, lalu `git add .` → `git commit -m "..."` → `git push`.
- **Backend:** ganti isi berkas, lalu **Deploy → Kelola deployment → ✏ → Versi: Versi baru → Deploy**. URL tetap sama.
- **Struktur database:** jalankan `setupAppEnvironment` lagi. Fungsi ini hanya menambah tab atau kolom yang belum ada, dan membuat salinan cadangan lebih dulu bila tabnya sudah berisi data.

## Rahasia & keamanan

| Nilai di Script Properties | Diisi oleh |
| --- | --- |
| `SESSION_SECRET`, `SPREADSHEET_ID`, `DRIVE_ROOT_FOLDER_ID`, `FOLDER_BUKTI`, `OWNER_EMAIL` | otomatis oleh setup |
| `GOOGLE_CLIENT_ID` | Anda, sekali (langkah C4) |

Jangan menambah editor di proyek Apps Script dan jangan membagikan spreadsheet databasenya. Bila curiga ada yang ikut masuk, jalankan `keluarkanSemuaPerangkat` dari `Auth.gs`.

## Fungsi yang bisa dijalankan manual

| Fungsi | Kegunaan |
| --- | --- |
| `setupAppEnvironment` | penyiapan awal, perbaikan jadwal, migrasi struktur |
| `cadangkanDatabase` | membuat salinan spreadsheet di folder Dompet Bunda |
| `keluarkanSemuaPerangkat` | semua perangkat harus masuk ulang |

## Yang perlu diketahui

- Perubahan langsung di Google Sheets terbaca setelah menekan **Muat Ulang**, atau otomatis paling lama sekitar 1 jam.
- Aplikasi bisa terbuka tanpa internet, tetapi menyimpan ke Google Sheets tetap perlu internet. Catatan yang belum terkirim disimpan sementara di perangkat sampai diterima server.
- Bukti kuliah maksimal 5 MB. Foto dikecilkan otomatis sebelum diunggah.
- Pekan belanja, menu, dan Goals berjalan Minggu–Sabtu. Pekan 1 dimulai hari Minggu pertama di bulan Januari, jadi 27 Desember 2026 – 2 Januari 2027 adalah pekan terakhir (ke-52) tahun 2026.
- Tabungan berdiri sendiri, terpisah dari toples dan Target Impian. **Setor** mengambil uang dari uang utama, **Tarik** mengurangi Tabungan tanpa mengembalikannya ke uang utama, dan keduanya bukan pengeluaran. Buka lewat kartu Tabungan di Dashboard.
- Catatan boleh bertanggal sampai 1 tahun ke depan. Catatan itu berlabel **Terjadwal** dan baru dihitung ke saldo, laporan, dan Catatan Rutin saat tanggalnya tiba.
