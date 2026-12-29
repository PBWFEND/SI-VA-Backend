/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";
const PORT = Number(process.env.PORT ?? 3010);
app.listen(PORT, () => console.log(`SaranaKampus JWT & RBAC (Pertemuan 10) aktif di http://localhost:${PORT}`));
