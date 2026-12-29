# Tugas Finalisasi dan Deployment — Pertemuan 15

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Prasyarat

- **Node.js** versi `>= 22` (diuji menggunakan Node.js `v24.15.0`)
- **npm**

---

## Cara Memasang, Menguji, Membangun, dan Menjalankan

### 1. Memasang Dependensi

```powershell
npm install
```

Salin file contoh environment jika diperlukan untuk konfigurasi lokal:

```powershell
Copy-Item .env.example .env
```

### 2. Menguji Aplikasi

Jalankan seluruh unit test dan integration test:

```powershell
npm test
```

### 3. Membangun Project (Build TypeScript)

Kompilasi kode TypeScript menjadi JavaScript pada folder `dist/` (`dist/server.js`):

```powershell
npm run build
```

### 4. Pemeriksaan Awal (Preflight)

Validasi konfigurasi environment dan kesiapan hasil build sebelum server dijalankan:

```powershell
npm run preflight
```

- Exit code `0`: seluruh konfigurasi dan hasil build siap (`preflight lulus`).
- Exit code `1`: ditemukan masalah pada konfigurasi atau `dist/` belum tersedia (`preflight gagal`).

### 5. Menjalankan Aplikasi

Jalankan server produksi dari hasil build (`node dist/server.js`):

```powershell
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

## Bukti & Verifikasi 6 Kriteria Finalisasi

### 1. Build TypeScript menghasilkan `dist/server.js` dan dapat dijalankan dengan `npm start`

Perintah `npm run build` berhasil membangun ulang folder `dist/` (`tsc -p tsconfig.build.json`) dan `npm start` berhasil menjalankan `node dist/server.js` pada port `3015`.

![Build dan Start](screenshot/1.png)

---

### 2. Konfigurasi dibaca dari environment, divalidasi, dan seluruh masalah dilaporkan sekaligus

Pengujian dilakukan dengan memberikan beberapa variabel tidak valid/kurang secara bersamaan:

```powershell
$env:NODE_ENV="production"; $env:PORT="70000"; $env:LOG_LEVEL="salah"; npm run preflight
Remove-Item Env:NODE_ENV, Env:PORT, Env:LOG_LEVEL
```

![Validasi Environment](screenshot/2.png)

---

### 3. Endpoint `/health` dan `/ready` tersedia dengan status yang sesuai

- **`GET /health`** mengembalikan status `200 OK` (`status: "up"`, `versi`, `lingkungan`, `uptimeDetik`).
- **`GET /ready`** mengembalikan status `200 OK` (`status: "siap"`, `pemeriksaan: {"konfigurasi": true, "penyimpanan": true}`).

**Endpoint `/health`:**

![Endpoint Health](screenshot/3-1.png)

**Endpoint `/ready`:**

![Endpoint Ready](screenshot/3-2.png)

---

### 4. `SIGTERM` ditangani dengan batas waktu penutupan (*Graceful Shutdown*)

Server menangkap sinyal penghentian (`SIGTERM` pada Linux/Docker, atau `SIGINT` saat dihentikan dengan `Ctrl + C` di Windows PowerShell), mencatat log `"pesan":"sinyal diterima"`, lalu menutup server secara bersih dengan log `"pesan":"server berhenti"`.

![Graceful Shutdown](screenshot/4.png)

---

### 5. Berkas Konfigurasi Deployment Lengkap & Konsisten

Seluruh berkas yang dibutuhkan untuk deployment telah tersedia pada root folder `Pertemuan_15/Tugas`:
- `.env.example`
- `.gitignore`
- `.dockerignore`
- `Dockerfile` (multi-stage build)
- `compose.yaml`

![Struktur Folder Deployment](screenshot/5.png)

---

### 6. Skrip `preflight` mengembalikan exit code yang benar & Pengujian Lulus

- **`npm test`:** Seluruh **24 pengujian lulus** (`pass 24`, `fail 0`).
- **`npm run preflight`:** Saat konfigurasi valid dan `dist/` tersedia, mengembalikan `buildSiap: true`, `masalah: []`, dan **`Exit code: 0`** (serta exit code `1` saat ditemukan masalah seperti pada Poin 2).

**Hasil `npm test`:**

![Hasil Test](screenshot/6-1.png)

**Hasil `npm run preflight` (Exit Code 0):**

![Hasil Preflight](screenshot/6-2.png)