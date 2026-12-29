/**
 * Pertemuan 14 — Proses server untuk demonstrasi manual dan client.
 * Tujuan: menjalankan app pada port tetap setelah test selesai dijalankan.
 * Cara menjalankan: npm start, lalu buka http://localhost:3014/docs.
 * Contoh pengujian: npm run client memerlukan server ini pada terminal lain.
 */

import { app } from "./app.ts";

const port = 3014; 

app.listen(port, () => {
  process.stdout.write(`server berjalan pada http://localhost:${port}\n`);
  process.stdout.write(`dokumentasi tersedia pada http://localhost:${port}/docs\n`);
}); 