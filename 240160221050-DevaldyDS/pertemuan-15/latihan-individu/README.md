# Latihan Individu — Pertemuan 15

Catatan jawaban untuk 6 poin Latihan Individu modul Pertemuan 15:

1. **Tanpa `NODE_ENV` vs `NODE_ENV=production`:** Tanpa `NODE_ENV`, aplikasi memakai bawaan `development` (`exit code 0`, `DATABASE_URL` belum wajib). Saat `NODE_ENV=production` tanpa `DATABASE_URL`, `preflight` gagal (`exit code 1`) karena *instance* produksi tidak boleh menerima trafik tanpa konfigurasi database.
2. **Hapus `dist/` lalu `NODE_ENV=production npm run preflight`:** Gagal (`exit code 1`) karena `dist/server.js` tidak ditemukan; mode produksi mensyaratkan hasil build siap pakai.
3. **`PORT=70000`:** Ditolak oleh `bacaKonfigurasi` (`KonfigurasiError`: di luar rentang `1-65535`).
4. **Kirim `SIGTERM` saat request `/lambat` aktif:** `server.close()` menghentikan koneksi baru dan menunggu request yang sedang berjalan selesai sebelum mencetak `Server ditutup bersih` (`exit 0`).
5. **Variabel baru `CORS_ORIGIN`:** Ditambahkan ke `jenis.ts`, `env.ts`, `.env.example`, `scripts/preflight.ts`, dan `README.md`.
6. **Docker & `BATAS_TUTUP_MS=1`:** `npm prune --omit=dev` mengecilkan *image* akhir dengan membuang *devDependencies*. Jika `BATAS_TUTUP_MS=1`, timer paksa memicu `process.exit(1)` sebelum request lambat selesai, berisiko memutus transaksi dan memicu *restart* berulang.

## Cara Menjalankan
```powershell
npm install
npm run typecheck
npm test
npm run build
npm run preflight
npm start
