/**
 * ============================================================
 * Pertemuan 3 — HTTP Server Node.js (Tanpa Express, ESM)
 * ============================================================
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Jalankan:
 *   node server.js
 *
 * Contoh ubah environment variable di PowerShell:
 *   $env:COURSE_CODE="CPMK115"; $env:PORT=3050; node server.js
 */

import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { APP_NAME, COURSE_CODE, NODE_ENV, PORT } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Data mahasiswa untuk endpoint latihan GET /students
const students = [
  { nim: "240160221010", nama: "Eka Barreeq Ibrahim", kelas: "SI-VA" },
  { nim: "240160221011", nama: "Ani Lestari", kelas: "SI-VA" },
];

// Helper kirim response JSON konsisten
const sendJSON = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload, null, 2));
};

// Helper baca file JSON secara asynchronous (node:fs/promises + node:path)
async function bacaJSON(namaFile) {
  const lokasiFile = path.join(__dirname, "data", namaFile);
  try {
    const isi = await readFile(lokasiFile, "utf8");
    return JSON.parse(isi);
  } catch (error) {
    console.error(`Gagal membaca file ${namaFile}:`, error.message);
    return null;
  }
}

const server = http.createServer(async (request, response) => {
  const { method, url } = request;
  const pathname = new URL(url, `http://localhost:${PORT}`).pathname;
  console.log(`[${new Date().toISOString()}] ${method} ${pathname}`);

  // 1. GET / — Informasi aplikasi
  if (method === "GET" && pathname === "/") {
    return sendJSON(response, 200, {
      success: true,
      message: `Selamat datang di ${APP_NAME}`,
      courseCode: COURSE_CODE,
      environment: NODE_ENV,
      endpoints: ["GET /", "GET /health", "GET /menu", "GET /students"],
    });
  }

  // 2. GET /health — Status server
  if (method === "GET" && pathname === "/health") {
    return sendJSON(response, 200, {
      success: true,
      status: "up",
      environment: NODE_ENV,
      node: process.version,
    });
  }

  // 3. GET /menu — Baca data menu.json secara asynchronous
  if (method === "GET" && pathname === "/menu") {
    const dataMenu = await bacaJSON("menu.json");
    if (!dataMenu) {
      return sendJSON(response, 500, {
        success: false,
        message: "Data menu gagal dimuat dari file",
      });
    }
    return sendJSON(response, 200, {
      success: true,
      total: dataMenu.length,
      data: dataMenu,
    });
  }

  // 4. GET /students — Endpoint latihan individu
  if (method === "GET" && pathname === "/students") {
    return sendJSON(response, 200, {
      success: true,
      total: students.length,
      data: students,
    });
  }

  // Selain endpoint di atas → 404 Not Found
  return sendJSON(response, 404, {
    success: false,
    message: `Endpoint ${method} ${pathname} tidak ditemukan`,
  });
});

server.listen(PORT, () => {
  console.log(`${APP_NAME} (${COURSE_CODE}) berjalan di http://localhost:${PORT}`);
});