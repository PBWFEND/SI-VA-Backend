/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import app from "./app.js";

const PORT = Number(process.env.PORT ?? 3004);
app.listen(PORT, () => {
  console.log(`RuangLab Express (Pertemuan 4) aktif di http://localhost:${PORT}`);
});
