# Lingkungan Pengujian AUTOMAN (terpisah dari produksi)

Branch ini **tidak boleh** diarahkan ke Firebase produksi `uns-fleet-service`.

## 1. Buat Firebase project pengujian

1. Buat project Firebase baru khusus pengujian (misalnya nama tampilan `AUTOMAN Test`). Project ID harus berbeda dari `uns-fleet-service`.
2. Aktifkan **Authentication > Sign-in method > Email/Password**.
3. Buat satu akun admin pengujian pada Authentication > Users.
4. Buat **Realtime Database** pada project pengujian. Pilih region yang diinginkan.
5. Pada Project settings > General > Your apps, daftarkan Web App dan salin konfigurasi Firebase.

## 2. Isi konfigurasi

Edit `firebase-test-config.js` pada branch ini. Ganti semua nilai `REPLACE_WITH_TEST_...` dengan nilai dari Web App dan URL RTDB project pengujian.

Jangan menyalin API key, project ID, database URL, atau app ID dari project produksi. Kode akan menolak konfigurasi yang masih placeholder dan memblokir project ID / URL database produksi.

## 3. Terapkan RTDB Rules khusus pengujian

Rules berikut hanya mengizinkan pengguna yang sudah login membaca/menulis namespace test. Rules ini tidak boleh diterapkan pada database produksi.

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "artifacts": {
      "uns-fleet-management-test": {
        "public": {
          "data": {
            ".read": "auth != null",
            ".write": "auth != null"
          },
          "data_v2": {
            ".read": "auth != null",
            ".write": "auth != null"
          }
        }
      }
    }
  }
}
```

## 4. Jalankan pengujian

Setiap commit pada branch ini juga menjalankan pemeriksaan sintaks statis melalui GitHub Actions.

1. Commit konfigurasi Firebase test yang sudah diisi ke branch ini (jangan ke `main`).
2. Buka aplikasi dari branch / deployment pengujian.
3. Login menggunakan akun admin test.
4. Jalankan CRUD armada, driver, odometer, pengajuan servis, log servis, serta impor/ekspor Excel.
5. Pastikan data hanya muncul pada RTDB project test dan path `artifacts/uns-fleet-management-test/public/data` atau `data_v2`.

## Perlindungan yang sudah dipasang

- Tidak ada fallback ke project Firebase produksi.
- Namespace RTDB dipaksa menjadi `uns-fleet-management-test`.
- URL/project produksi ditolak saat inisialisasi.
- Pengiriman Telegram, Google Sheets, dan upload Google Drive dinonaktifkan pada branch pengujian.
- GitHub Actions menjalankan pemeriksaan sintaks JavaScript module dan isolasi konfigurasi.

**Catatan:** sebelum `firebase-test-config.js` diisi, aplikasi memang akan berhenti dengan pesan konfigurasi belum lengkap. Ini disengaja agar branch pengujian tidak pernah diam-diam tersambung ke data produksi.
