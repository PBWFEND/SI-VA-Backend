/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import app from "./app.ts";
const PORT = Number(process.env.PORT ?? 3013);
app.listen(PORT, () => console.log(`SaranaKampus Testing (Pertemuan 13) aktif di http://localhost:${PORT}`));
