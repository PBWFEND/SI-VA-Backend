# TUGAS LATIHAN INDIVIDU – PERTEMUAN 15

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend 
**Pertemuan:** 15

---

## 1. Deskripsi

Latihan individu Pertemuan 15 membahas konfigurasi aplikasi backend, pemeriksaan kesiapan aplikasi (*preflight*), validasi environment variable, proses build, serta mekanisme penutupan server secara bertahap (*graceful shutdown*).

Aplikasi yang digunakan adalah API Perpustakaan yang dikembangkan menggunakan Node.js, TypeScript, dan Express.

## 2. Konfigurasi Aplikasi

Konfigurasi aplikasi dikelola melalui environment variable pada file `.env` atau melalui environment sistem.

| Variabel | Nilai Default | Keterangan |
|---|---|---|
| NODE_ENV | development | Lingkungan aplikasi |
| PORT | 3015 | Port server |
| LOG_LEVEL | info | Tingkat pencatatan log |
| APP_VERSION | 1.0.0 | Versi aplikasi |
| APP_NAME | API Perpustakaan | Nama aplikasi |
| DATABASE_URL | file:./data/dev.db | Lokasi database |
| BATAS_TUTUP_MS | 10000 | Batas waktu penutupan server |
| CORS_ORIGIN | http://localhost:5173 | Asal aplikasi yang diizinkan untuk konfigurasi CORS |

Variabel `CORS_ORIGIN` ditambahkan pada fungsi `bacaKonfigurasi`, file `.env.example`, dan dokumentasi README.

## 3. Hasil Pengerjaan dan Pengujian

### 3.1 Pengujian Preflight pada Development dan Production

Pengujian dilakukan menggunakan perintah:

```powershell
Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
npm run preflight
```

Hasil pengujian menunjukkan status **lulus** dengan lingkungan development dan exit code 0.

Selanjutnya dilakukan pengujian pada lingkungan production:

```powershell
$env:NODE_ENV = "production"
npm run preflight
```

Hasil pengujian menunjukkan status **gagal** dengan pesan `DATABASE_URL wajib diisi pada production` dan exit code 1.

**Kesimpulan:** Pada lingkungan development, aplikasi memiliki nilai default DATABASE_URL. Sementara itu, pada lingkungan production, DATABASE_URL wajib diisi secara eksplisit.

### 3.2 Pengujian Preflight Setelah Folder Dist Dihapus

Folder `dist` dihapus untuk mengetahui apakah aplikasi dapat melewati pemeriksaan preflight tanpa hasil build.

Perintah yang digunakan:

```powershell
Remove-Item dist -Recurse -Force
$env:NODE_ENV = "production"
npm run preflight
```

Hasil pengujian menunjukkan status gagal dengan dua pesan:
- DATABASE_URL wajib diisi pada production.
- File dist/server.js belum tersedia. Jalankan npm run build.

**Kesimpulan:** Aplikasi membutuhkan konfigurasi database production dan file hasil build agar dapat memenuhi pemeriksaan kesiapan aplikasi.

### 3.3 Pengujian Validasi PORT

Pengujian dilakukan dengan mengatur nilai PORT menjadi 70000.

```powershell
$env:NODE_ENV = "development"
$env:PORT = "70000"
npm run preflight
```

Hasil pengujian menunjukkan status gagal dengan pesan:

`PORT harus berupa angka antara 1 sampai 65535`

**Kesimpulan:** Validasi PORT berhasil mendeteksi nilai port yang berada di luar rentang yang diperbolehkan.

Setelah pengujian, nilai PORT dikembalikan ke kondisi sebelumnya.

### 3.4 Pengujian Penutupan Server

Pengujian dilakukan untuk melihat proses penutupan server ketika menerima sinyal penghentian.

Server dijalankan menggunakan:

```powershell
$env:NODE_ENV = "development"
$env:BATAS_TUTUP_MS = "10000"
npm start
```

Selanjutnya, request lambat dikirim melalui endpoint `/__test/slow` menggunakan PowerShell lain. Pengujian SIGTERM melalui proses Node.js pada Windows tidak menampilkan log graceful shutdown yang diharapkan, sehingga mekanisme tersebut belum dapat diverifikasi melalui pengujian ini.

Pengujian berikutnya menggunakan SIGINT melalui Ctrl+C. Hasil log menunjukkan:

```text
Menerima SIGINT, server sedang ditutup
Server berhasil ditutup. Semua request selesai diproses.
```

**Kesimpulan:** Pada pengujian SIGINT, server berhasil menunggu request yang sedang diproses hingga selesai sebelum melakukan penutupan.

### 3.5 Penambahan Variabel CORS_ORIGIN

Variabel `CORS_ORIGIN` ditambahkan pada fungsi `bacaKonfigurasi` di file `src/config/env.ts`.

Nilai default yang digunakan:

```text
CORS_ORIGIN=http://localhost:5173
```

Variabel tersebut juga ditambahkan ke file `.env.example` dan dokumentasi README.

**Kesimpulan:** Penambahan konfigurasi berhasil dilakukan dan diperiksa melalui pengujian build serta typecheck. Variabel ini masih berupa konfigurasi dan belum diterapkan melalui middleware CORS pada aplikasi.

### 3.6 Pengujian Docker dan Batas Waktu Penutupan

Pengujian Docker belum dapat dilakukan karena Docker CLI tidak tersedia pada perangkat. Selain itu, file Dockerfile belum tersedia pada folder `latihan-individu`.

Pengujian batas waktu penutupan dilakukan dengan mengatur:

```powershell
$env:NODE_ENV = "development"
$env:BATAS_TUTUP_MS = "1"
npm start
```

Kemudian request lambat dikirim melalui endpoint `/__test/slow`, dan server diberikan sinyal SIGINT menggunakan Ctrl+C.

Hasil log menunjukkan:

```text
Menerima SIGINT, server sedang ditutup
Server berhasil ditutup. Semua request selesai diproses.
```

Request juga berhasil memberikan respons:

```text
status : selesai
pesan  : Request lambat berhasil diselesaikan
```

**Kesimpulan:** Pada pengujian ini, request berhasil diselesaikan sebelum server ditutup. Nilai `BATAS_TUTUP_MS` sebesar 1 ms tetap berisiko karena terlalu singkat untuk menangani request yang membutuhkan waktu lebih lama. Pengujian ini belum menunjukkan terjadinya penghentian paksa.

Pengukuran ukuran image Docker sebelum dan sesudah `npm prune --omit=dev` belum dilakukan karena Docker tidak tersedia.

## 4. Pemeriksaan Akhir

Setelah perubahan konfigurasi dilakukan, beberapa pemeriksaan dijalankan kembali.

**Pengujian unit dan integrasi:**

```powershell
npm test
```

Hasil: **16 pengujian berhasil dan 0 pengujian gagal.**

**Pemeriksaan TypeScript:**

```powershell
npm run typecheck
```

Hasil: Berhasil tanpa error.

**Build aplikasi:**

```powershell
npm run build
```

Hasil: Berhasil membuat ulang folder `dist`.

## 5. Kesimpulan

Berdasarkan pengerjaan latihan individu Pertemuan 15, konfigurasi aplikasi backend berhasil diperiksa dan divalidasi melalui pengujian preflight, validasi PORT, penambahan variabel CORS_ORIGIN, serta pengujian mekanisme penutupan server. Pengujian akhir menunjukkan 16 pengujian berhasil, pemeriksaan TypeScript berjalan tanpa error, dan proses build berhasil dilakukan. Pengujian Docker belum dilaksanakan karena Docker tidak tersedia pada perangkat.