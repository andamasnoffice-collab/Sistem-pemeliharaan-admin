# Pengujian AUTOMAN tanpa Firebase produksi

Branch ini memakai **Firebase Emulator Suite**. Tidak perlu membuat project Firebase cloud, memasukkan API key produksi, atau menyentuh database `uns-fleet-service`.

## Pengamanan

- Project emulator: `demo-uns-fleet-test`.
- Namespace data: `artifacts/uns-fleet-management-test/public/data` dan `data_v2`.
- Auth Emulator: port `9099`.
- Realtime Database Emulator: port `9000`.
- Emulator UI: port `4000`.
- Rules menolak semua akses tanpa login dan menolak path di luar namespace test.
- Kode branch menolak konfigurasi non-emulator dan tidak punya fallback ke Firebase produksi.
- Telegram, Google Sheets, dan Google Drive dinonaktifkan pada branch test.

## Jalankan di komputer

Persyaratan: Node.js, Java 21 atau lebih baru, dan koneksi internet untuk mengunduh Firebase Emulator pertama kali.

1. Clone repo dan checkout branch `testing/index-7-upload`.
2. Dari root repository, jalankan:

   ```bash
   npx --yes firebase-tools@latest emulators:start --only auth,database --project demo-uns-fleet-test
   ```

3. Buka terminal kedua pada root repository, lalu jalankan server web statis:

   ```bash
   python -m http.server 8080
   ```

4. Buka `http://127.0.0.1:8080` pada browser.
5. Buka Emulator UI di `http://127.0.0.1:4000`, masuk ke Authentication, lalu buat akun Email/Password untuk admin pengujian.
6. Login ke aplikasi dengan akun emulator tersebut. Semua penulisan hanya masuk ke emulator lokal.
7. Untuk mengakhiri sesi, hentikan emulator dengan Ctrl+C. Data emulator lokal dapat dihapus tanpa memengaruhi data produksi.

## Pengujian otomatis

Setiap push pada branch ini menjalankan:
- Pemeriksaan sintaks JavaScript module pada `index.html`.
- Pemeriksaan agar koneksi Firebase hanya memakai emulator.
- Pengujian Auth Emulator: pembuatan user dan penerbitan token.
- Pengujian RTDB: akses tanpa login ditolak, akses login di namespace test berhasil, dan namespace produksi ditolak.

Workflow menggunakan `firebase.json` dan `database.rules.json`. Jangan menyalin rules test ini ke Firebase produksi.

## Cakupan uji fungsi aplikasi

Setelah emulator berjalan dan akun test dibuat, uji manual:
1. Login/logout.
2. Baca daftar armada dan driver.
3. Tambah, edit, dan hapus armada/driver.
4. Perbarui odometer.
5. Buat dan ubah pengajuan servis.
6. Tambah/edit/hapus log servis.
7. Impor Excel armada dan log servis, termasuk invoice duplikat dan file tidak valid.
8. Ekspor laporan dan pastikan tidak ada pesan sukses palsu ketika Firebase menolak operasi.

**Batasan:** GitHub Actions memverifikasi sintaks dan keamanan akses Firebase Emulator. Itu belum sama dengan pengujian klik UI melalui browser. Uji fungsi UI tetap perlu dijalankan pada browser lokal sesuai langkah di atas.
