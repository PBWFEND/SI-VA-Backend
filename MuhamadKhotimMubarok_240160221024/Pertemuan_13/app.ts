/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";
import * as service from "./src/service/ruang.service.ts";
import { validasiInputRuang } from "./src/validation/ruang.validation.ts";

const app = express();
app.use(express.json());

app.get("/api/ruang", (_req, res) => {
  res.json({ success: true, data: service.ambilSemua() });
});

app.get("/api/ruang/:id", (req, res) => {
  const ruang = service.ambilById(Number(req.params.id));
  if (!ruang) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Ruang tidak ditemukan" });
  return res.json({ success: true, data: ruang });
});

app.post("/api/ruang", (req, res) => {
  try {
    const valid = validasiInputRuang(req.body);
    return res.status(201).json({ success: true, data: service.buat(valid) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Input tidak valid";
    const status = msg === "CONFLICT" ? 409 : 400;
    return res.status(status).json({ success: false, code: status === 409 ? "CONFLICT" : "VALIDATION_ERROR", message: msg });
  }
});

app.delete("/api/ruang/:id", (req, res) => {
  if (!service.hapus(Number(req.params.id))) {
    return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Ruang tidak ditemukan" });
  }
  return res.status(204).end();
});

export default app;
