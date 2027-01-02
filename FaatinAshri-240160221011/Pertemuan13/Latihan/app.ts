/**
 * Pertemuan 13 — Aplikasi Express yang dapat diuji tanpa menyalakan port tetap.
 * Tujuan: mengekspor `app` agar test integrasi dapat memanggilnya lewat server
 *         sementara pada port 0, bukan lewat proses server yang sudah berjalan.
 * Cara menjalankan: diimpor oleh server.ts dan oleh test integrasi.
 * Contoh pengujian: GET /health menghasilkan 200 disertai header X-Request-Id.
 */

import express, { type Request, type Response } from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";

const app = express();
app.disable("x-powered-by");

// Penanda request dipasang paling awal agar response error pun membawa header.
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));

// Endpoint kesehatan dipakai test sebagai pemeriksaan bahwa app siap dipanggil.
app.get("/health", (request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    data: { status: "up" },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

app.use("/api/buku", bukuRoutes);

// Middleware 404 dan error handler berada di akhir rantai, sehingga seluruh
// kegagalan melewati keduanya sebelum response ditulis.
app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };
