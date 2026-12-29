/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.get("/health", (_req, res) => res.json({ success: true, status: "hidup", layanan: "RuangLab Kampus API" }));
app.get("/ready", (_req, res) => res.json({ success: true, status: "siap", layanan: "RuangLab Kampus API" }));
export default app;
