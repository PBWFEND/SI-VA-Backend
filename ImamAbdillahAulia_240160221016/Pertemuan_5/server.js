/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import app from "./app.js";
const PORT = Number(process.env.PORT ?? 3005);
app.listen(PORT, () => console.log(`SaranaKampus RESTful API (Pertemuan 5) aktif di http://localhost:${PORT}`));
