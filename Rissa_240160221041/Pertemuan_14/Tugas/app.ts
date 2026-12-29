/**
 * Pertemuan 14 — Aplikasi Express dengan dokumentasi API.
 * Tujuan: mengekspor `app` agar test memanggilnya lewat server sementara dan
 *         demonstrasi manual menjalankannya lewat server.ts pada port tetap.
 * Cara menjalankan: diimpor oleh server.ts, client.ts lewat HTTP, dan test.
 * Contoh pengujian: GET /docs menghasilkan HTML berisi daftar endpoint.
 */

import express, { type Request, type Response } from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts"; 

const app = express();
app.disable("x-powered-by"); 

// Penanda request dipasang paling awal agar response dokumentasi pun memilikinya.
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));
app.use(docsRoutes);

/** Endpoint kesehatan juga dicantumkan pada dokumen OpenAPI. */
app.get("/health", (request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    data: { status: "up" },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

app.use(docsRoutes);
app.use("/api/buku", bukuRoutes);

// Middleware 404 dan error handler berada di akhir rantai, sehingga seluruh
// kegagalan melewati keduanya sebelum response ditulis.
app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };