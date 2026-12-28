/**
 * Pertemuan 5 — Menjalankan RESTful API E-Warung Kampus
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import app from "./app.js";

const port = Number(process.env.PORT ?? 3006);

app.listen(port, () => {
  console.log(`RESTful API E-Warung berjalan di http://localhost:${port}`);
});