# Pertemuan 15 — Latihan Individu: Finalisasi, Build, Preflight, Graceful Shutdown, dan Artefak Deployment

**Nama:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Judul Latihan

Verifikasi Build Production (`dist/`), Preflight Environment, Penolakan `PORT=70000`, Graceful Shutdown saat In-Flight Request (`SIGTERM` & `BATAS_TUTUP_MS=1`), Konsistensi `CORS_ORIGIN`, dan Audit Artefak Docker pada REST API Sistem Informasi Absensi Organisasi.

## 2. Tujuan Latihan

1. Menguji perbedaan eksekusi `npm run preflight` tanpa `NODE_ENV` (default `development`) dan dengan `NODE_ENV=production`.
2. Membuktikan mekanisme fail-closed `npm run preflight` saat folder `dist/` dihapus pada mode `production`, lalu memulihkannya dengan `npm run build`.
3. Menguji validasi batas port (`PORT=70000`) saat menjalankan hasil kompilasi `node dist/server.js`.
4. Membuktikan bahwa request yang sedang diproses (*in-flight*) tetap selesai `200 OK` ketika `SIGTERM` dikirim (`BATAS_TUTUP_MS=10000`), serta menjelaskan risiko pengaturan `BATAS_TUTUP_MS=1` ms yang memicu paksa `process.exit(1)`.
5. Memeriksa konsistensi variabel `CORS_ORIGIN` pada `src/config/env.ts`, `.env.example`, dan `Tugas-Finalisasi/README.md`.
6. Mengidentifikasi status artefak Docker (`Dockerfile`, `compose.yaml`, `.dockerignore`) dan mencatat alasan objektif bahwa `docker build` belum terverifikasi pada perangkat tanpa Docker Desktop / WSL 2.

## 3. Ringkasan Instruksi Asli Dosen

Mengacu pada bagian **19. Latihan Individu** di `pertemuan-15/15-Pertemuan-15.md` (`PBWFEND/Prak-backend`):

1. **Eksperimen `NODE_ENV=production` & `npm run preflight`:** Bandingkan `npm run preflight` tanpa `NODE_ENV` vs `NODE_ENV=production`; uji penghapusan folder `dist/` lalu jalankan `NODE_ENV=production npm run preflight`; verifikasi startup dengan `PORT=70000` dan catat pesan errornya.
2. **Eksperimen Graceful Shutdown:** Uji skenario ketika ada request masih berjalan (*in-flight*) lalu server menerima `SIGTERM`; jelaskan risiko jika `BATAS_TUTUP_MS` diset terlalu singkat (misalnya `1` ms).
3. **Eksperimen Docker (`build` & `compose`):** Jalankan `docker build` dan periksa ukuran image (bila Docker tersedia di lingkungan eksekusi), serta periksa apakah `CORS_ORIGIN` sudah tercantum di `.env.example` dan `README.md` (`Tugas-Finalisasi`).
4. **Kuis singkat:** Menjawab 4 pertanyaan mengenai tujuan `rewriteRelativeImportExtensions`, perbedaan `/health` vs `/ready`, alasan multi-stage build Docker, dan mengapa `DATABASE_URL` wajib eksplisit di mode `production`.

## 4. Implementasi yang Dilakukan

1. Memperbarui `Pertemuan-15/Tugas-Finalisasi/scripts/test-shutdown.ts` agar menguji 3 skenario nyata secara berurutan pada proses terisolasi:
   - Skenario 1: `dist/server.js` menerima `SIGTERM` setelah `/ready` (`Exit code: 0`).
   - Skenario 2: Server terkompilasi melayani request lambat `/slow-test` (250 ms) dan menerima `SIGTERM` saat request masih *in-flight* dengan `BATAS_TUTUP_MS=10000`.
   - Skenario 3: Server yang sama melayani `/slow-test` dan menerima `SIGTERM` saat *in-flight* dengan `BATAS_TUTUP_MS=1` untuk membuktikan mekanisme paksa *timeout* shutdown.
2. Memeriksa konsistensi `CORS_ORIGIN` across-files (`src/config/env.ts`, `.env.example`, `Tugas-Finalisasi/README.md`) — terbukti sudah konsisten tercantum (`http://localhost:5173,http://127.0.0.1:5173`).
3. Menjalankan uji terisolasi penghapusan sementara `dist/` dengan blok `try/finally` yang langsung memulihkan `npm run build`, serta uji subprocess `PORT=70000 node dist/server.js`.
4. Memperbarui `Pertemuan-15/Tugas-Finalisasi/README.md` agar menampilkan cuplikan output `npm run test:shutdown` terbaru.

## 5. Lokasi File Implementasi

- Skrip uji graceful shutdown (diperbarui): [`Tugas-Finalisasi/scripts/test-shutdown.ts`](../Tugas-Finalisasi/scripts/test-shutdown.ts)
- Skrip preflight & validasi env: [`Tugas-Finalisasi/scripts/preflight.ts`](../Tugas-Finalisasi/scripts/preflight.ts), [`Tugas-Finalisasi/src/config/env.ts`](../Tugas-Finalisasi/src/config/env.ts)
- Contoh env & dokumentasi utama: [`Tugas-Finalisasi/.env.example`](../Tugas-Finalisasi/.env.example), [`Tugas-Finalisasi/README.md`](../Tugas-Finalisasi/README.md)
- Artefak container: [`Tugas-Finalisasi/Dockerfile`](../Tugas-Finalisasi/Dockerfile), [`Tugas-Finalisasi/compose.yaml`](../Tugas-Finalisasi/compose.yaml), [`Tugas-Finalisasi/.dockerignore`](../Tugas-Finalisasi/.dockerignore)

## 6. Cara Menjalankan Pengujian

Dari direktori `Pertemuan-15/Tugas-Finalisasi/`:

```powershell
npm run typecheck
npm test
npm run build
npm run preflight
$env:NODE_ENV = "production"; npm run preflight
$env:NODE_ENV = "production"; $env:PORT = "70000"; node dist/server.js
$env:PORT = "3015"; npm run test:shutdown
```

## 7. Bukti Output Aktual

Seluruh output di bawah dijalankan langsung di `Pertemuan-15/Tugas-Finalisasi/` dengan database SQLite sementara:

### a. `npm run typecheck`, `npm test`, dan `npm run build`

```text
> npm run typecheck
tsc --noEmit
typecheck_exit=0

> npm test
ℹ tests 23
ℹ suites 10
ℹ pass 23
ℹ fail 0
ℹ duration_ms 8953.3927
test_exit=0

> npm run build
build_exit=0
```

### b. `npm run preflight` (tanpa `NODE_ENV` vs `NODE_ENV=production` vs `dist/` dihapus)

```text
=== Tanpa NODE_ENV (default development) ===
{
  "node": "24.15.0",
  "nodeOk": true,
  "envLokal": false,
  "lingkungan": "development",
  "host": "127.0.0.1",
  "port": 3015,
  "versi": "1.0.0",
  "logLevel": "info",
  "databaseUrl": "file:C:\\Users\\ASUS\\AppData\\Local\\Temp\\p15-lat-bbdd6236-b78f-45c3-beae-00921d58fc5d.db",
  "jwtSecretSet": true,
  "corsOrigins": ["http://localhost:5173", "http://127.0.0.1:5173"],
  "buildSiap": true,
  "masalah": []
}
preflight_default_exit=0

=== NODE_ENV=production (dist/ tersedia) ===
{
  "lingkungan": "production",
  "buildSiap": true,
  "masalah": []
}
preflight_prod_ok_exit=0

=== Hapus dist/ lalu NODE_ENV=production npm run preflight ===
{
  "lingkungan": "production",
  "buildSiap": false,
  "masalah": [
    "dist/server.js belum tersedia; jalankan 'npm run build' terlebih dahulu"
  ]
}
preflight_no_dist_exit=1

=== Pemulihan build final (npm run build) ===
rebuild_exit=0
```

### c. Uji `PORT=70000 node dist/server.js`

```text
node : {"waktu":"2026-12-21T14:16:03.597Z","tingkat":"error","pesan":"Konfigurasi environment tidak valid:\n- PORT harus berupa bilangan bulat antara 1 dan 65535, diterima \"70000\""}
port_70000_exit=1
```

### d. Uji `npm run test:shutdown` (Idle, In-Flight `BATAS_TUTUP_MS=10000`, dan In-Flight `BATAS_TUTUP_MS=1`)

```text
=== GRACEFUL SHUTDOWN (dist/server.js) ===
Port: 64194 | Exit code: 0
{"waktu":"2026-12-21T14:16:07.317Z","tingkat":"info","pesan":"server berjalan","host":"127.0.0.1","port":64194,"environment":"production","version":"1.0.0","databaseUrl":"file:C:\\Users\\ASUS\\AppData\\Local\\Temp\\p15-shutdown-2c88f5bc0810453b.db"}
{"waktu":"2026-12-21T14:16:07.515Z","tingkat":"info","pesan":"request selesai","requestId":"39394756-ac16-4bc4-9f2b-5738a0543536","method":"GET","path":"/ready","status":200,"durasiMs":169.26}
{"waktu":"2026-12-21T14:16:07.539Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"waktu":"2026-12-21T14:16:07.551Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}

=== IN-FLIGHT SIGTERM (BATAS_TUTUP_MS=10000) ===
Exit code: 0 | Client response: {"ok":true,"status":200,"body":{"success":true,"message":"request lambat selesai"}}
{"waktu":"2026-12-21T14:16:08.266Z","tingkat":"info","pesan":"slow test server siap","port":64204,"batasTutupMs":10000}
{"waktu":"2026-12-21T14:16:08.426Z","tingkat":"info","pesan":"sinyal penghentian diterima saat in-flight","sinyal":"SIGTERM"}
{"waktu":"2026-12-21T14:16:11.731Z","tingkat":"info","pesan":"server berhenti bersih setelah in-flight selesai","sinyal":"SIGTERM"}

=== IN-FLIGHT SIGTERM (BATAS_TUTUP_MS=1) ===
Exit code: 1 | Client response: {"ok":false,"error":"fetch failed"}
{"waktu":"2026-12-21T14:16:12.426Z","tingkat":"info","pesan":"slow test server siap","port":50885,"batasTutupMs":1}
{"waktu":"2026-12-21T14:16:12.618Z","tingkat":"info","pesan":"sinyal penghentian diterima saat in-flight","sinyal":"SIGTERM"}
{"waktu":"2026-12-21T14:16:12.624Z","tingkat":"error","pesan":"penghentian melebihi batas waktu, proses dihentikan paksa","sinyal":"SIGTERM","batasTutupMs":1}
shutdown_exit=0
```

### e. Audit `CORS_ORIGIN` dan Status Docker

- `CORS_ORIGIN` ditemukan konsisten di [`src/config/env.ts`](../Tugas-Finalisasi/src/config/env.ts) (membaca daftar origin dipisah koma dan membuang wildcard `*`), [`.env.example`](../Tugas-Finalisasi/.env.example) (`CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`), dan [`Tugas-Finalisasi/README.md`](../Tugas-Finalisasi/README.md).
- **Docker build & ukuran image: `NOT VERIFIED`** — `Dockerfile`, `compose.yaml`, dan `.dockerignore` tersedia dan lolos inspeksi statis, namun `docker build` / `docker compose up` tidak dapat dijalankan karena perangkat pengujian (`Windows 11 Home Build 26300`, `Intel Celeron N4020`, RAM `3.83 GB`, sisa disk `C:` `3.98 GB`) belum terpasang WSL 2 maupun Docker Desktop.

## 8. Penjelasan Hasil & Jawaban Kuis

### Risiko `BATAS_TUTUP_MS=1`
Ketika `BATAS_TUTUP_MS` diset terlalu kecil (`1` ms), timer penghenti paksa langsung aktif sebelum request *in-flight* (250 ms) selesai maupun transaksi database ditutup. Akibatnya klien mengalami koneksi terputus mendadak (`{"ok":false,"error":"fetch failed"}`), server keluar dengan status tidak bersih (`Exit code: 1`), dan operasi penulisan database (`POST /absensi` atau `POST /anggota`) berisiko terhenti di tengah jalan sehingga menyisakan state tidak tuntas atau koneksi SQLite tidak tertutup secara eksplisit.

### Jawaban Kuis Singkat P15

1. **Mengapa `tsconfig.build.json` membutuhkan `rewriteRelativeImportExtensions`?**  
   Di Node.js ESM native, import relatif pada runtime hasil kompilasi harus mengarah ke file `.js`, bukan `.ts`. Saat pengembangan dengan `--experimental-strip-types` kita menulis `import ... from "./app.ts"`, sehingga `rewriteRelativeImportExtensions: true` otomatis mengubah ekstensi `.ts` menjadi `.js` di folder `dist/` agar `node dist/server.js` dapat berjalan tanpa flag TypeScript.
2. **Perbedaan `GET /health` dan `GET /ready`:**  
   `GET /health` adalah *liveness probe* yang hanya memastikan proses Express masih hidup tanpa menyentuh database (`200`), sedangkan `GET /ready` adalah *readiness probe* yang memverifikasi konfigurasi dan menjalankan query ringan `SELECT 1` ke SQLite (`200` bila siap menerima traffic, `503` bila database gagal).
3. **Mengapa `Dockerfile` memakai multi-stage build?**  
   Tahap *builder* mengompilasi TypeScript (`tsc -p tsconfig.build.json`) dan menghasilkan artefak Prisma dengan `devDependencies`, sedangkan tahap *runner* hanya menyalin `dist/`, dependensi produksi (`--omit=dev`), serta menjalankan proses dengan user non-root `node` sehingga ukuran image jauh lebih kecil dan permukaan serangannya berkurang.
4. **Mengapa `DATABASE_URL` tidak boleh memakai fallback `./prisma/dev.db` saat `NODE_ENV=production`?**  
   Fallback ke file SQLite lokal di environment production berisiko membuat aplikasi terhubung ke database kosong/sementara atau menyebabkan kegagalan senyap saat container dijalankan. Memaksa `DATABASE_URL` eksplisit menerapkan prinsip *fail-closed* sejak startup.

## 9. Kesimpulan

Seluruh verifikasi lokal Pertemuan 15 berstatus **PASS** (`23/23` test lulus, `typecheck` 0 error, `npm run build` menghasilkan `dist/server.js`, `npm run preflight` membedakan `development` vs `production` dan mendeteksi hilangnya `dist/` dengan `exit 1`, `PORT=70000` ditolak dengan `exit 1`, `SIGTERM` menjaga *in-flight request* selesai `200 OK`, dan `BATAS_TUTUP_MS=1` membuktikan mekanisme paksa `exit 1`). `CORS_ORIGIN` terkonfirmasi konsisten across-files, sedangkan `docker build` & ukuran image berstatus **NOT VERIFIED** karena ketiadaan Docker Desktop/WSL 2 pada perangkat uji.
