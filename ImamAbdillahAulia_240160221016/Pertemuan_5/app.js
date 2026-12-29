/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.use(express.json());

let idBerikutnya = 3;
const alatMap = new Map([
  [1, { id: 1, kode: "PRJ-01", nama: "Proyektor Epson", lokasi: "Gudang Utama", jumlahTersedia: 4, kondisi: "BAIK" }],
  [2, { id: 2, kode: "CAM-01", nama: "Kamera DSLR Canon", lokasi: "Studio", jumlahTersedia: 2, kondisi: "BAIK" }],
]);

app.get("/api/alat", (_req, res) => {
  res.json({ success: true, data: Array.from(alatMap.values()) });
});

app.get("/api/alat/:id", (req, res) => {
  const alat = alatMap.get(Number(req.params.id));
  if (!alat) return res.status(404).json({ success: false, message: "Alat tidak ditemukan" });
  return res.json({ success: true, data: alat });
});

app.post("/api/alat", (req, res) => {
  const { kode, nama, lokasi = "Gudang Utama", jumlahTersedia } = req.body ?? {};
  if (!kode || !nama || !Number.isInteger(jumlahTersedia) || jumlahTersedia < 0) {
    return res.status(400).json({ success: false, message: "Data alat tidak valid" });
  }
  const baru = { id: idBerikutnya++, kode: String(kode).trim(), nama: String(nama).trim(), lokasi, jumlahTersedia, kondisi: "BAIK" };
  alatMap.set(baru.id, baru);
  return res.status(201).json({ success: true, data: baru });
});

app.patch("/api/alat/:id", (req, res) => {
  const id = Number(req.params.id);
  const alat = alatMap.get(id);
  if (!alat) return res.status(404).json({ success: false, message: "Alat tidak ditemukan" });
  const diperbarui = {
    ...alat,
    ...(req.body?.nama ? { nama: String(req.body.nama).trim() } : {}),
    ...(req.body?.kondisi ? { kondisi: String(req.body.kondisi).trim().toUpperCase() } : {}),
    ...(Number.isInteger(req.body?.jumlahTersedia) && req.body.jumlahTersedia >= 0
      ? { jumlahTersedia: req.body.jumlahTersedia }
      : {}),
  };
  alatMap.set(id, diperbarui);
  return res.json({ success: true, data: diperbarui });
});

app.delete("/api/alat/:id", (req, res) => {
  if (!alatMap.delete(Number(req.params.id))) {
    return res.status(404).json({ success: false, message: "Alat tidak ditemukan" });
  }
  return res.status(204).end();
});

export default app;
