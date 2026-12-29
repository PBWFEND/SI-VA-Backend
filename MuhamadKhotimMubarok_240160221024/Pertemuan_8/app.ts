/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";
import { prisma } from "./prisma/client.ts";
import { buatReservasiTransaksi, daftarReservasi } from "./src/service/reservasi.service.ts";

const app = express();
app.use(express.json());

app.get("/api/ruang", async (_req, res) => {
  res.json({ success: true, data: await prisma.ruang.findMany({ orderBy: { id: "asc" } }) });
});

app.get("/api/reservasi", async (_req, res) => {
  res.json({ success: true, data: await daftarReservasi() });
});

app.post("/api/reservasi", async (req, res) => {
  try {
    const data = await buatReservasiTransaksi(req.body);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal membuat reservasi";
    return res.status(400).json({ success: false, message: msg });
  }
});

export default app;
