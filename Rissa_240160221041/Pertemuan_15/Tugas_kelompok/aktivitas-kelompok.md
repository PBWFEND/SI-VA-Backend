# Aktivitas Kelompok Pertemuan 15

**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita  

## Prasyarat

- **Node.js** versi `>= 22` (diuji menggunakan Node.js `v24.15.0`)
- **npm**

## Cara Memasang, Menguji, Membangun, dan Menjalankan

```powershell
# 1. Pasang dependensi
npm install

# 2. Jalankan pengujian
npm test

# 3. Bangun project (menghasilkan dist/server.js)
npm run build

# 4. Validasi awal sebelum start
npm run preflight

# 5. Jalankan server production
npm start
```

---

## Daftar Variabel Environment

| Variabel | Default | Wajib di Production | Keterangan |
| :--- | :--- | :---: | :--- |
| `NODE_ENV` | `development` | Tidak | Lingkungan aplikasi (`development`, `test`, atau `production`). |
| `PORT` | `3015` | Tidak | Port TCP server (bilangan bulat `1` sampai `65535`). |
| `APP_VERSION` | `1.0.0` | Tidak | Versi aplikasi yang ditampilkan pada log dan endpoint `/health` & `/ready`. |
| `APP_NAME` | `API Perpustakaan` | Tidak | Nama layanan aplikasi. |
| `LOG_LEVEL` | `info` | Tidak | Tingkat log (`debug`, `info`, `warn`, atau `error`). |
| `DATABASE_URL` | `file:./data/dev.db` | **Ya** | Alamat koneksi database. Wajib diisi ketika `NODE_ENV=production`. |
| `CORS_ORIGIN` | `*` | Tidak | Daftar origin yang diizinkan untuk akses lintas domain (CORS). |

---

## Pelaksanaan 6 Langkah Aktivitas Kelompok

### 1. Menambahkan `tsconfig.build.json` dan Build ke `dist/server.js`

Berkas `tsconfig.build.json` telah dikonfigurasi agar proses kompilasi hanya menyertakan kode produksi (mengecualikan folder pengujian) dan menghasilkan berkas `dist/server.js`.

```powershell
npm run build
npm start
```

---

### 2. Pembacaan Konfigurasi dari Environment & Laporan Error Sekaligus

Seluruh nilai konfigurasi yang sebelumnya ditulis tetap (*hardcoded*) telah diganti dengan pembacaan dari `process.env` melalui `src/config/env.ts`. Validasi mengumpulkan seluruh masalah ke dalam satu array `masalah` dan melaporkannya sekaligus dalam satu error.

```powershell
$env:NODE_ENV="production"; $env:PORT="70000"; $env:LOG_LEVEL="salah"; npm run preflight
Remove-Item Env:NODE_ENV, Env:PORT, Env:LOG_LEVEL
```

---

### 3. Endpoint `/health` dan `/ready`

Menambahkan dua endpoint pemeriksaan dengan fungsi dan status yang berbeda sesuai hasil pemeriksaan:
- **`GET /health`** — memeriksa apakah proses server hidup (`200 OK`, `status: "up"`).
- **`GET /ready`** — memeriksa kesiapan konfigurasi dan penyimpanan untuk menerima trafik (`200 OK`, `status: "siap"` jika seluruh pemeriksaan bernilai `true`).

---

### 4. Penanganan `SIGTERM` dengan Batas Waktu (*Graceful Shutdown*)

Server menangkap sinyal penghentian (`SIGTERM` pada Linux/Docker, atau `SIGINT` saat dihentikan dengan `Ctrl + C` di Windows PowerShell) dengan batas waktu tunggu sebelum menutup paksa, sehingga request yang sedang berjalan tetap dapat diselesaikan tanpa terputus.

Log penutupan mencatat sinyal yang diterima (`"pesan":"sinyal diterima"`), menyelesaikan koneksi aktif, lalu berhenti bersih (`"pesan":"server berhenti"`).

---

### 5. Berkas `.env.example`, `.gitignore`, `.dockerignore`, `Dockerfile` Multi-Stage, dan `compose.yaml`

Seluruh berkas konfigurasi deployment untuk satu layanan telah tersedia dan konsisten pada root folder project:
- `.env.example` — contoh daftar variabel environment tanpa nilai rahasia.
- `.gitignore` — mengabaikan `node_modules/`, `dist/`, dan file `.env` lokal.
- `.dockerignore` — mengabaikan berkas yang tidak diperlukan saat proses *build* image Docker.
- `Dockerfile` — menggunakan *multi-stage build* agar image akhir tetap ringan.
- `compose.yaml` — konfigurasi Docker Compose untuk satu layanan backend.

---

### 6. Skrip `preflight` (Exit Code `1` Saat Production Tidak Lengkap)

Skrip `scripts/preflight.ts` memvalidasi kesiapan konfigurasi dan hasil build:
- Mengembalikan **`Exit code: 1`** ketika konfigurasi `production` tidak lengkap (misalnya `NODE_ENV=production` tanpa `DATABASE_URL`).
- Mengembalikan **`Exit code: 0`** ketika seluruh konfigurasi valid dan `dist/` tersedia.

**Perintah uji gagal (`Exit code: 1`):**
```powershell
$env:NODE_ENV="production"; npm run preflight; echo "Exit code: $LASTEXITCODE"
Remove-Item Env:NODE_ENV
```
