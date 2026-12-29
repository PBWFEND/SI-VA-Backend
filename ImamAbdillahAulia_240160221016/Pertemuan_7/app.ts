/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import alatRoutes from "./src/routes/alat.routes.ts";

const app = express();
app.use(express.json());
app.use("/api/alat", alatRoutes);
export default app;
