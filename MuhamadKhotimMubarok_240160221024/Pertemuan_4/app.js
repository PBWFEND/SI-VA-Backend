/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.use(express.json());

const daftarRuang = [
  { id: 1, kode: "LAB-RPL", nama: "Lab Rekayasa Perangkat Lunak", gedung: "A", kapasitas: 40 },
  { id: 2, kode: "R-105", nama: "Ruang Kelas 105", gedung: "B", kapasitas: 36 },
];

app.get("/health", (_req, res) => {
  res.json({ success: true, layanan: "RuangLab Express Dasar", pertemuan: 4 });
});

app.get("/api/ruang", (req, res) => {
  const { gedung } = req.query;
  const hasil = gedung
    ? daftarRuang.filter((r) => r.gedung.toLowerCase() === String(gedung).toLowerCase())
    : daftarRuang;
  res.json({ success: true, data: hasil });
});

app.post("/api/ruang", (req, res) => {
  const { kode, nama, gedung, kapasitas } = req.body ?? {};
  if (!kode || !nama || !kapasitas) {
    return res.status(400).json({ success: false, message: "kode, nama, dan kapasitas wajib diisi" });
  }
  const baru = { id: daftarRuang.length + 1, kode, nama, gedung: gedung ?? "A", kapasitas: Number(kapasitas) };
  daftarRuang.push(baru);
  return res.status(201).json({ success: true, data: baru });
});

export default app;
