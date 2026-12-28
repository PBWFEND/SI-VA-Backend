/**
 * Pertemuan 4 — Express.js Dasar (Menjalankan HTTP Server)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import app from "./app.js";

const port = Number(process.env.PORT ?? 3004);

app.listen(port, () => {
  console.log(`Express E-Warung API berjalan di http://localhost:${port}`);
});