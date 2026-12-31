# LATIHAN INDIVIDU — PERTEMUAN 15
## BUILD, PREFLIGHT, `CORS_ORIGIN`, GRACEFUL SHUTDOWN, DAN AUDIT DOCKER

- **Nama:** Sandika Yusuf Permana
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Domain:** Proyek latihan terisolasi (referensi P15, terpisah dari mini project Mahasiswa)

---

## Ringkasan Hasil 6 Latihan

### 1. Preflight tanpa `NODE_ENV` vs `NODE_ENV=production`
- Tanpa `NODE_ENV`: `lingkungan: "development"`, `databaseUrl: "file:./data/dev.db"`, `masalah: []`, **exit code `0`**.
- Dengan `NODE_ENV=production` (tanpa `DATABASE_URL`): `lingkungan: "(tidak valid)"`, `masalah: ["DATABASE_URL wajib diisi ketika NODE_ENV=production"]`, **exit code `1`**.

### 2. Preflight `production` tanpa `dist/`
- Setelah `dist/` dihapus dan `DATABASE_URL=file:./prod.db` disetel: `buildSiap: false`, `masalah: ["dist/server.js belum ada; jalankan npm run build sebelum deploy"]`, **exit code `1`**.
- Setelah `npm run build` dijalankan ulang (exit code `0`), preflight kembali **lulus** (`buildSiap: true`, **exit code `0`**).

### 3. `PORT=70000`
- `masalah: ["PORT harus bilangan bulat 1 sampai 65535 (diterima \"70000\")"]`, **exit code `1`**. Konfigurasi dikembalikan setelah uji.

### 4. `SIGTERM` saat Request Sedang Berlangsung
- Catatan OS Windows: `child.kill('SIGTERM')` pada Windows menjalankan terminasi paksa OS (`TerminateProcess`, `exitCode: null`) sehingga handler JS `process.on('SIGTERM')` tidak dipanggil oleh libuv.
- Verifikasi handler `SIGTERM` asli pada `dist/server.js` via `process.emit('SIGTERM', 'SIGTERM')` dengan endpoint uji sementara `/__delay` (`600ms`, hanya aktif saat `ENABLE_TEST_DELAY=true`):
  - **`BATAS_TUTUP_MS=10000`:** `exit=0`, request selesai **`200`** (`{"ok":true,"pesan":"request lambat selesai"}`), log `"server berhenti bersih"`.

### 5. Variabel Baru `CORS_ORIGIN`
- Ditambahkan pada `src/config/env.ts` (`bacaCorsOrigin`), `scripts/preflight.ts`, `.env.example`, dan `tests/unit/konfigurasi.test.ts`.
- Menolak URL invalid dan wildcard `*`, mengembalikan array kosong di `production` bila tidak diisi.
- `npm test`: **`6 tests, 1 suite, 6 pass, 0 fail`** (exit code `0`).
- `npm run typecheck`: **0 error** (exit code `0`).

### 6. Docker & `BATAS_TUTUP_MS=1`
- **Status Docker runtime:** **BELUM DIUJI** karena **Docker CLI tidak tersedia** di komputer ini.
- **Audit statis `Dockerfile` & `compose.yaml`:** multi-stage (`node:22-alpine`), `npm ci`, `npm run build && npm prune --omit=dev`, `USER node`, `EXPOSE 3015`, `HEALTHCHECK` ke `/health`, `stop_grace_period: 15s`.
- **Eksperimen `BATAS_TUTUP_MS=1`:**
  - `exit=1`, stderr mencatat `"batas waktu shutdown tercapai"`.
  - **Risiko:** request lambat yang masih berjalan (mis. transaksi DB atau upload) akan terputus paksa sebelum selesai sehingga client menerima error jaringan dan data berpotensi tidak konsisten.
