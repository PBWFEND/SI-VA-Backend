/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import app from "./app.ts";
const PORT = Number(process.env.PORT ?? 3009);
app.listen(PORT, () => console.log(`SaranaKampus Auth scrypt (Pertemuan 9) aktif di http://localhost:${PORT}`));
