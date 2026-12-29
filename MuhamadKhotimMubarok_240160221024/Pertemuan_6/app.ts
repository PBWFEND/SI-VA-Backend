/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";
import { prisma } from "./prisma/client.ts";

const app = express();
app.use(express.json());

app.get("/api/ruang", async (_req, res) => {
  const data = await prisma.ruang.findMany({ orderBy: { id: "asc" } });
  res.json({ success: true, data });
});

app.get("/api/ruang/:id", async (req, res) => {
  const id = Number(req.params.id);
  const ruang = await prisma.ruang.findUnique({ where: { id } });
  if (!ruang) return res.status(404).json({ success: false, message: "Ruang tidak ditemukan" });
  return res.json({ success: true, data: ruang });
});

app.post("/api/ruang", async (req, res) => {
  const { kode, nama, gedung, kapasitas, kategori } = req.body ?? {};
  const data = await prisma.ruang.create({
    data: {
      kode: String(kode),
      nama: String(nama),
      gedung: String(gedung ?? "Gedung A"),
      kapasitas: Number(kapasitas),
      kategori: String(kategori ?? "LAB"),
    },
  });
  res.status(201).json({ success: true, data });
});

app.patch("/api/ruang/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = await prisma.ruang.update({
    where: { id },
    data: req.body,
  });
  res.json({ success: true, data });
});

app.delete("/api/ruang/:id", async (req, res) => {
  await prisma.ruang.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default app;
