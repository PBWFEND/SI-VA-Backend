/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import * as service from "./src/service/alat.service.ts";
import { validasiInputAlat } from "./src/validation/alat.validation.ts";

const app = express();
app.use(express.json());

app.get("/api/alat", (_req, res) => {
  res.json({ success: true, data: service.ambilSemua() });
});

app.get("/api/alat/:id", (req, res) => {
  const alat = service.ambilById(Number(req.params.id));
  if (!alat) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Alat tidak ditemukan" });
  return res.json({ success: true, data: alat });
});

app.post("/api/alat", (req, res) => {
  try {
    const valid = validasiInputAlat(req.body);
    return res.status(201).json({ success: true, data: service.buat(valid) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Input tidak valid";
    const status = msg === "CONFLICT" ? 409 : 400;
    return res.status(status).json({ success: false, code: status === 409 ? "CONFLICT" : "VALIDATION_ERROR", message: msg });
  }
});

app.delete("/api/alat/:id", (req, res) => {
  if (!service.hapus(Number(req.params.id))) {
    return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Alat tidak ditemukan" });
  }
  return res.status(204).end();
});

export default app;
