/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import { login, register } from "./src/service/auth.service.ts";

const app = express();
app.use(express.json());

app.post("/api/auth/register", (req, res) => {
  try {
    const { nama, email, password } = req.body ?? {};
    if (!nama || !email || !password || String(password).length < 8) {
      return res.status(400).json({ success: false, message: "nama, email, dan password minimal 8 karakter wajib diisi" });
    }
    return res.status(201).json({ success: true, data: register(String(nama), String(email), String(password)) });
  } catch (err) {
    return res.status(409).json({ success: false, message: err instanceof Error ? err.message : "Gagal daftar" });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    return res.json({ success: true, data: login(String(email ?? ""), String(password ?? "")) });
  } catch (err) {
    return res.status(401).json({ success: false, message: err instanceof Error ? err.message : "Login gagal" });
  }
});

export default app;
