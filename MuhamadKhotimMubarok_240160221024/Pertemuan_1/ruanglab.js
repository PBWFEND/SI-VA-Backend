/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import http from "node:http";

const PORT = 3001;

const daftarRuang = [
  { id: 1, kode: "LAB-RPL", nama: "Lab Rekayasa Perangkat Lunak", gedung: "Gedung A", kapasitas: 40, kategori: "LAB", tersedia: true },
  { id: 2, kode: "R-201", nama: "Ruang Kelas 201", gedung: "Gedung B", kapasitas: 35, kategori: "KELAS", tersedia: true },
  { id: 3, kode: "AUD-1", nama: "Auditorium Utama", gedung: "Gedung Rektorat", kapasitas: 180, kategori: "AUDITORIUM", tersedia: false },
];

const kirimJson = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  if (req.method === "GET" && url.pathname === "/health") {
    return kirimJson(res, 200, { success: true, layanan: "RuangLab Kampus API", pertemuan: 1 });
  }
  if (req.method === "GET" && url.pathname === "/api/ruang") {
    return kirimJson(res, 200, { success: true, data: daftarRuang });
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/ruang/")) {
    const id = Number(url.pathname.split("/").pop());
    const ruang = daftarRuang.find((r) => r.id === id);
    if (!ruang) return kirimJson(res, 404, { success: false, message: "Ruang tidak ditemukan" });
    return kirimJson(res, 200, { success: true, data: ruang });
  }
  return kirimJson(res, 404, { success: false, message: "Endpoint tidak ditemukan" });
});

server.listen(PORT, () => {
  console.log(`RuangLab Kampus (Pertemuan 1) berjalan di http://localhost:${PORT}`);
});
