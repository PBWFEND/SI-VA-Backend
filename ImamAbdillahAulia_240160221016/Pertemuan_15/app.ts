/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
const app = express();
app.get("/health", (_req, res) => res.json({ success: true, status: "hidup", layanan: "SaranaKampus API" }));
app.get("/ready", (_req, res) => res.json({ success: true, status: "siap", layanan: "SaranaKampus API" }));
export default app;
