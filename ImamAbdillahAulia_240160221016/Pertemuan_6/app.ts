/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import { prisma } from "./prisma/client.ts";

const app = express();
app.use(express.json());

app.get("/api/alat", async (_req, res) => {
  const data = await prisma.alat.findMany({ orderBy: { id: "asc" } });
  res.json({ success: true, data });
});

app.get("/api/alat/:id", async (req, res) => {
  const alat = await prisma.alat.findUnique({ where: { id: Number(req.params.id) } });
  if (!alat) return res.status(404).json({ success: false, message: "Alat tidak ditemukan" });
  return res.json({ success: true, data: alat });
});

app.post("/api/alat", async (req, res) => {
  const { kode, nama, lokasi, jumlahTotal, kategori } = req.body ?? {};
  const total = Number(jumlahTotal);
  const data = await prisma.alat.create({
    data: {
      kode: String(kode),
      nama: String(nama),
      lokasi: String(lokasi ?? "Gudang Utama"),
      jumlahTotal: total,
      jumlahTersedia: total,
      kategori: String(kategori ?? "ELEKTRONIK"),
    },
  });
  res.status(201).json({ success: true, data });
});

app.patch("/api/alat/:id", async (req, res) => {
  const data = await prisma.alat.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json({ success: true, data });
});

app.delete("/api/alat/:id", async (req, res) => {
  await prisma.alat.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default app;
