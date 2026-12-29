/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import app from "./app.js";

const PORT = Number(process.env.PORT ?? 3005);
app.listen(PORT, () => console.log(`RuangLab RESTful API (Pertemuan 5) aktif di http://localhost:${PORT}`));
