/**
 * Pertemuan 13 — Proses server untuk demonstrasi manual.
 * Tujuan: menjalankan app pada port tetap setelah test selesai dijalankan.
 * Cara menjalankan: npm start, lalu buka http://localhost:3013/health.
 * Contoh pengujian: npm test tidak memakai berkas ini; test memakai port 0.
 */

import { app } from "./app.ts";

const port = 3013;

app.listen(port, () => {
  process.stdout.write(`server berjalan pada http://localhost:${port}\n`);
});
