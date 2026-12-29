# Tugas Individu Pertemuan 1 — HTTP, REST & JSON

- **Nama:** Imam Abdillah Aulia
- **NIM:** `240160221016`
- **Kelas:** `SI-VA`
- **Studi Kasus:** SaranaKampus (Inventaris & Peminjaman Alat Kampus)

## Daftar Endpoint Awal
| Method | Endpoint | Status | Fungsi |
| --- | --- | --- | --- |
| GET | `/health` | 200 | Mengecek status layanan |
| GET | `/api/alat` | 200 | Menampilkan seluruh inventaris alat kampus |
| GET | `/api/alat/:id` | 200 / 404 | Menampilkan detail satu alat |

## Menjalankan Server
```powershell
node saranakampus.js
curl.exe http://localhost:3001/api/alat
```
