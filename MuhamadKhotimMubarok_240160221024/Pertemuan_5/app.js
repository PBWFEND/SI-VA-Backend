/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.use(express.json());

let idBerikutnya = 3;
const ruangMap = new Map([
  [1, { id: 1, kode: "LAB-RPL", nama: "Lab RPL", gedung: "A", kapasitas: 40, tersedia: true }],
  [2, { id: 2, kode: "LAB-MM", nama: "Lab Multimedia", gedung: "C", kapasitas: 32, tersedia: true }],
]);

app.get("/api/ruang", (_req, res) => {
  res.json({ success: true, data: Array.from(ruangMap.values()) });
});

app.get("/api/ruang/:id", (req, res) => {
  const ruang = ruangMap.get(Number(req.params.id));
  if (!ruang) return res.status(404).json({ success: false, message: "Ruang tidak ditemukan" });
  return res.json({ success: true, data: ruang });
});

app.post("/api/ruang", (req, res) => {
  const { kode, nama, gedung = "A", kapasitas } = req.body ?? {};
  if (!kode || !nama || !Number.isInteger(kapasitas) || kapasitas <= 0) {
    return res.status(400).json({ success: false, message: "Data ruang tidak valid" });
  }
  const baru = { id: idBerikutnya++, kode: String(kode).trim(), nama: String(nama).trim(), gedung, kapasitas, tersedia: true };
  ruangMap.set(baru.id, baru);
  return res.status(201).json({ success: true, data: baru });
});

app.patch("/api/ruang/:id", (req, res) => {
  const id = Number(req.params.id);
  const ruang = ruangMap.get(id);
  if (!ruang) return res.status(404).json({ success: false, message: "Ruang tidak ditemukan" });
  const diperbarui = {
    ...ruang,
    ...(req.body?.nama ? { nama: String(req.body.nama).trim() } : {}),
    ...(typeof req.body?.tersedia === "boolean" ? { tersedia: req.body.tersedia } : {}),
    ...(Number.isInteger(req.body?.kapasitas) && req.body.kapasitas > 0 ? { kapasitas: req.body.kapasitas } : {}),
  };
  ruangMap.set(id, diperbarui);
  return res.json({ success: true, data: diperbarui });
});

app.delete("/api/ruang/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!ruangMap.delete(id)) return res.status(404).json({ success: false, message: "Ruang tidak ditemukan" });
  return res.status(204).end();
});

export default app;
