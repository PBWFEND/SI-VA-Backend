/**
 * Latihan Individu Pertemuan 14 — Aplikasi Express dengan dokumentasi API.
 */

import express, { type Request, type Response } from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";

const app = express();
app.disable("x-powered-by");

app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    data: { status: "up" },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

app.use(docsRoutes);
app.use("/api/buku", bukuRoutes);

app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };
