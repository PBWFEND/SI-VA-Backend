/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import "dotenv/config";
import app from "./app.ts";
import { catatLog } from "./src/logger/logger.ts";

const PORT = Number(process.env.PORT ?? 3012);
const server = app.listen(PORT, () => catatLog("info", `SaranaKampus (Pertemuan 12) aktif di port ${PORT}`));

const tutupRapi = (sinyal: string) => {
  catatLog("info", `Menerima ${sinyal}, menutup server dengan rapi...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on("SIGINT", () => tutupRapi("SIGINT"));
process.on("SIGTERM", () => tutupRapi("SIGTERM"));
