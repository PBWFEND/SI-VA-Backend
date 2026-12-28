/**
 * Pertemuan 12 — Aplikasi Express dengan error handling, logging, dan konfigurasi terpusat
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import express, { type Request, type Response } from "express";
import { menuRoutes } from "./src/routes/menu.routes.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { corsTerbatas, securityHeaders } from "./src/middleware/security.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { logger } from "./src/logger/logger.ts";

const app = express();
app.disable("x-powered-by");

app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({ success: true, data: { status: "up" } });
});

// Endpoint uji redaksi log password (Latihan Individu §17.4)
app.post("/uji-redaksi", (request: Request, response: Response) => {
  const input =
    typeof request.body === "object" && request.body !== null
      ? (request.body as Record<string, unknown>)
      : {};
  logger.info("uji redaksi log", {
    email: input.email ?? "guest@kampus.ac.id",
    password: input.password ?? "rahasia123",
    token: input.token ?? "contoh-token",
  });
  response.status(200).json({
    success: true,
    message: "Silakan periksa log server; field sensitif telah diredaksi menjadi [REDACTED]",
  });
});

app.use("/api/menu", menuRoutes);

app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };