/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import app from "./app.ts";
const PORT = Number(process.env.PORT ?? 3014);
app.listen(PORT, () => console.log(`RuangLab OpenAPI (Pertemuan 14) aktif di http://localhost:${PORT}/docs`));
