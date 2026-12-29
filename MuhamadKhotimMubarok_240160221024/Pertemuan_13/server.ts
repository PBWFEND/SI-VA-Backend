/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import app from "./app.ts";
const PORT = Number(process.env.PORT ?? 3013);
app.listen(PORT, () => console.log(`RuangLab Testing (Pertemuan 13) aktif di http://localhost:${PORT}`));
