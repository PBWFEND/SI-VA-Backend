/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";

const app = express();
app.use(express.json());

const daftarAlat = [
  { id: 1, kode: "PRJ-01", nama: "Proyektor Epson", lokasi: "Gudang A", jumlahTersedia: 4 },
  { id: 2, kode: "MIC-01", nama: "Mikrofon Wireless", lokasi: "Ruang Audio", jumlahTersedia: 6 },
];

app.get("/health", (_req, res) => {
  res.json({ success: true, layanan: "SaranaKampus Express Dasar", pertemuan: 4 });
});

app.get("/api/alat", (req, res) => {
  const { lokasi } = req.query;
  const hasil = lokasi
    ? daftarAlat.filter((a) => a.lokasi.toLowerCase().includes(String(lokasi).toLowerCase()))
    : daftarAlat;
  res.json({ success: true, data: hasil });
});

app.post("/api/alat", (req, res) => {
  const { kode, nama, lokasi, jumlahTersedia } = req.body ?? {};
  if (!kode || !nama || jumlahTersedia === undefined) {
    return res.status(400).json({ success: false, message: "kode, nama, dan jumlahTersedia wajib diisi" });
  }
  const baru = {
    id: daftarAlat.length + 1,
    kode: String(kode).trim(),
    nama: String(nama).trim(),
    lokasi: String(lokasi ?? "Gudang Utama"),
    jumlahTersedia: Number(jumlahTersedia),
  };
  daftarAlat.push(baru);
  return res.status(201).json({ success: true, data: baru });
});

export default app;
