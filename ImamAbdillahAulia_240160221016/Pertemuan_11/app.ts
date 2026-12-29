/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { randomUUID } from "node:crypto";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

const app = express();
app.use(helmet());
app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json({ limit: "64kb" }));

app.use((req, res, next) => {
  const id = req.header("x-request-id") ?? randomUUID();
  res.setHeader("X-Request-Id", id);
  next();
});

app.use(
  rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Terlalu banyak permintaan, coba lagi nanti" },
  })
);

app.get("/health", (_req, res) => {
  res.json({ success: true, layanan: "SaranaKampus Secured API", pertemuan: 11 });
});

export default app;
