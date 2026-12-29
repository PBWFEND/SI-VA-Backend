/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { bacaPort } from "../src/config/env.ts";
const port = bacaPort();
console.log(`Preflight OK — PORT=${port}, NODE_ENV=${process.env.NODE_ENV ?? "development"}`);
