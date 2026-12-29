/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import { buatToken } from "./src/service/token.service.ts";
import { autentikasiWajib, periksaRole, type RequestDenganUser } from "./src/middleware/auth.middleware.ts";

const app = express();
app.use(express.json());

app.post("/api/auth/token-demo", (req, res) => {
  const role = req.body?.role === "ADMIN" ? "ADMIN" : "MAHASISWA";
  const token = buatToken({ sub: "240160221016", email: "imam@kampus.ac.id", role });
  res.json({ success: true, token, role });
});

app.get("/api/profil", autentikasiWajib, (req: RequestDenganUser, res) => {
  res.json({ success: true, data: req.pengguna });
});

app.delete("/api/alat/:id", autentikasiWajib, periksaRole("ADMIN"), (req, res) => {
  res.json({ success: true, message: `Alat ${req.params.id} berhasil dihapus oleh ADMIN` });
});

export default app;
