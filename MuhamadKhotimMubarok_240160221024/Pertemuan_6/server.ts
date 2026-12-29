/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";

const PORT = Number(process.env.PORT ?? 3006);
app.listen(PORT, () => console.log(`RuangLab Prisma CRUD (Pertemuan 6) aktif di http://localhost:${PORT}`));
