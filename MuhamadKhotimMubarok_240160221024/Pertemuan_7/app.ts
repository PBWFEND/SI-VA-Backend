/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";
import ruangRoutes from "./src/routes/ruang.routes.ts";

const app = express();
app.use(express.json());
app.use("/api/ruang", ruangRoutes);
export default app;
