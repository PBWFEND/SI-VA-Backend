/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import app from "./app.js";
const PORT = Number(process.env.PORT ?? 3004);
app.listen(PORT, () => console.log(`SaranaKampus Express (Pertemuan 4) aktif di http://localhost:${PORT}`));
