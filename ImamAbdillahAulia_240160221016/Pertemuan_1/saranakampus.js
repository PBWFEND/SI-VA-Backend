/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import http from "node:http";

const PORT = 3001;

const daftarAlat = [
  { id: 1, kode: "PRJ-01", nama: "Proyektor Epson EB-X51", lokasi: "Gudang Utama", jumlahTersedia: 4, kategori: "PROYEKTOR", kondisi: "BAIK" },
  { id: 2, kode: "MIC-01", nama: "Mikrofon Wireless Shure", lokasi: "Ruang Audio", jumlahTersedia: 6, kategori: "AUDIO", kondisi: "BAIK" },
  { id: 3, kode: "SWT-01", nama: "Switch Cisco 24 Port", lokasi: "Lab Jaringan", jumlahTersedia: 2, kategori: "JARINGAN", kondisi: "BAIK" },
];

const kirimJson = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  if (req.method === "GET" && url.pathname === "/health") {
    return kirimJson(res, 200, { success: true, layanan: "SaranaKampus API", pertemuan: 1 });
  }
  if (req.method === "GET" && url.pathname === "/api/alat") {
    return kirimJson(res, 200, { success: true, data: daftarAlat });
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/alat/")) {
    const id = Number(url.pathname.split("/").pop());
    const alat = daftarAlat.find((a) => a.id === id);
    if (!alat) return kirimJson(res, 404, { success: false, message: "Alat tidak ditemukan" });
    return kirimJson(res, 200, { success: true, data: alat });
  }
  return kirimJson(res, 404, { success: false, message: "Endpoint tidak ditemukan" });
});

server.listen(PORT, () => {
  console.log(`SaranaKampus (Pertemuan 1) berjalan di http://localhost:${PORT}`);
});
