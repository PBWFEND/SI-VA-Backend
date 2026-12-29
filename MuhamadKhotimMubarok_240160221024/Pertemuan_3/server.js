/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import http from "node:http";
import { readFile } from "node:fs/promises";
import { PORT, NAMA_APLIKASI } from "./config.js";

const bacaDataRuang = async () => {
  const isi = await readFile(new URL("./ruang.json", import.meta.url), "utf-8");
  return JSON.parse(isi);
};

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, app: NAMA_APLIKASI }));
    return;
  }
  if (req.method === "GET" && req.url === "/api/ruang") {
    const data = await bacaDataRuang();
    res.writeHead(200);
    res.end(JSON.stringify({ success: true, total: data.length, data }));
    return;
  }
  res.writeHead(404);
  res.end(JSON.stringify({ success: false, message: "Route tidak ditemukan" }));
});

server.listen(PORT, () => console.log(`${NAMA_APLIKASI} berjalan di http://localhost:${PORT}`));
