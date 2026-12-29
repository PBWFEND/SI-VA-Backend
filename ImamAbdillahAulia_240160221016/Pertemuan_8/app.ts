/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import { prisma } from "./prisma/client.ts";
import { buatPeminjamanTransaksi, daftarPeminjaman } from "./src/service/peminjaman.service.ts";

const app = express();
app.use(express.json());

app.get("/api/alat", async (_req, res) => {
  res.json({ success: true, data: await prisma.alat.findMany({ orderBy: { id: "asc" } }) });
});

app.get("/api/peminjaman", async (_req, res) => {
  res.json({ success: true, data: await daftarPeminjaman() });
});

app.post("/api/peminjaman", async (req, res) => {
  try {
    const data = await buatPeminjamanTransaksi(req.body);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, message: err instanceof Error ? err.message : "Gagal meminjam alat" });
  }
});

export default app;
