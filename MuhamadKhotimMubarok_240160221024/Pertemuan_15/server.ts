/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";
import { bacaPort } from "./src/config/env.ts";

const PORT = bacaPort();
app.listen(PORT, () => console.log(`RuangLab Production (Pertemuan 15) aktif di http://localhost:${PORT}`));
