/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";

const PORT = Number(process.env.PORT ?? 3007);
app.listen(PORT, () => console.log(`RuangLab Layered API (Pertemuan 7) aktif di http://localhost:${PORT}`));
