/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";
import { bacaPort } from "./src/config/env.ts";
const PORT = bacaPort();
app.listen(PORT, () => console.log(`SaranaKampus Production (Pertemuan 15) aktif di http://localhost:${PORT}`));
