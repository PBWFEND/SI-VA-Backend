import express from "express";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { securityHeaders, corsTerbatas } from "./src/middleware/security.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";

export const app = express();

// 1. Konteks request & logging (paling awal agar semua request tercatat)
app.use(beriRequestId);
app.use(catatAkses);

// 2. Keamanan & parsing body
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(express.json({ limit: "100kb" }));

// 3. Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// 4. Route bisnis
app.use("/api/buku", bukuRoutes);

// 5. Penanganan 404 & error handler terpusat (paling akhir)
app.use(tanganiTidakDitemukan);
app.use(errorHandler);