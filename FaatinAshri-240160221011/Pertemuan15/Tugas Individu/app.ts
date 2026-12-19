/**
 * Pertemuan 15 — Aplikasi Express siap deploy.
 * Tujuan: menyusun middleware, route kesehatan, dan route resource menjadi satu
 *         aplikasi yang dapat dijalankan langsung maupun dari hasil build.
 * Cara menjalankan: diimpor oleh server.ts dan test integrasi.
 * Contoh pengujian: GET /health menghasilkan 200; GET /ready menghasilkan status siap.
 */

import express from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";

const app = express();

// Header versi Express tidak diperlukan dan hanya menambah informasi bagi penyerang.
app.disable("x-powered-by");

// Penanda request dipasang paling awal agar log, response sukses, dan error
// memakai pengenal yang sama saat ditelusuri di lingkungan production.
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));

// Route kesehatan berada tanpa prefix agar platform deployment dapat memanggil
// alamat tetap yang tidak berubah ketika versi API dinaikkan.
app.use(healthRoutes);
app.use("/api/buku", bukuRoutes);

// Middleware 404 dan error handler berada di akhir rantai, sehingga kegagalan
// yang tidak tertangani route tetap melewati satu bentuk response.
app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };
