# Tugas Individu Pertemuan 1 — HTTP, REST & JSON

- **Nama:** Muhamad Khotim Mubarok
- **NIM:** `240160221024`
- **Kelas:** `SI-VA`
- **Studi Kasus:** RuangLab Kampus

## Daftar Endpoint Awal
| Method | Endpoint | Status | Fungsi |
| --- | --- | --- | --- |
| GET | `/health` | 200 | Mengecek status layanan |
| GET | `/api/ruang` | 200 | Menampilkan seluruh ruang & laboratorium |
| GET | `/api/ruang/:id` | 200 / 404 | Menampilkan detail satu ruang |

## Menjalankan Server
```powershell
node ruanglab.js
curl.exe http://localhost:3001/api/ruang
```
