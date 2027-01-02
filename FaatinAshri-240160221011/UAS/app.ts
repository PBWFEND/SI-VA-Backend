/**
 * Aplikasi Express utama - Sistem Informasi Perpustakaan.
 */

import express from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";

const app = express();

app.disable("x-powered-by");
app.use(beriRequestId);
app.use(catatAkses);
app.use(express.json({ limit: "100kb" }));

app.use(healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/buku", bukuRoutes);

app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };
