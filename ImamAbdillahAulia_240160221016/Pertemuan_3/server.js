/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import http from "node:http";
import { readFile } from "node:fs/promises";
import { PORT, NAMA_APLIKASI } from "./config.js";

const bacaDataAlat = async () => {
  const isi = await readFile(new URL("./alat.json", import.meta.url), "utf-8");
  return JSON.parse(isi);
};

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, app: NAMA_APLIKASI }));
    return;
  }
  if (req.method === "GET" && req.url === "/api/alat") {
    const data = await bacaDataAlat();
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, total: data.length, data }));
    return;
  }
  res.writeHead(404);
  res.end(JSON.stringify({ success: false, message: "Route tidak ditemukan" }));
});

server.listen(PORT, () => console.log(`${NAMA_APLIKASI} berjalan di http://localhost:${PORT}`));
