import express from "express";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { getPrisma } from "./src/db.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import {
  type RequestBerId,
  beriRequestId,
  catatAkses,
} from "./src/middleware/request-context.middleware.ts";
import {
  buatPembatasiGlobal,
  corsTerbatas,
  permissionsPolicy,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import { absensiRoutes } from "./src/routes/absensi.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { buatAuthRoutes } from "./src/routes/auth.routes.ts";
import { penggunaRoutes } from "./src/routes/pengguna.routes.ts";

export const buatApp = () => {
  const app = express();
  app.disable("x-powered-by");

  // 1. Korelasi request, security headers, CORS selektif, log akses, & rate limiter
  app.use(beriRequestId);
  app.use(securityHeaders);
  app.use(permissionsPolicy);
  app.use(corsTerbatas());
  app.use(catatAkses);
  app.use(buatPembatasiGlobal());

  app.use(express.json({ limit: "100kb" }));

  // 2. Endpoint dasar & kesehatan API (liveness/readiness terpisah pada P15)
  app.get("/", (request, response) => {
    const config = ambilKonfigurasi();
    response.status(200).json({
      success: true,
      project: "Sistem Informasi Absensi Organisasi",
      module: "Pertemuan 12 - Error Handling, Logging, dan Konfigurasi",
      version: config.appVersion,
      requestId: (request as RequestBerId).requestId ?? "-",
    });
  });

  app.get("/api/health", async (request, response) => {
    const requestId = (request as RequestBerId).requestId ?? "-";
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      response.status(200).json({
        success: true,
        message: "API dan database terhubung",
        requestId,
      });
    } catch {
      response.status(503).json({
        success: false,
        code: "INTERNAL",
        message: "Koneksi database gagal",
        requestId,
      });
    }
  });

  // 3. Route bisnis & autentikasi
  app.use("/auth", buatAuthRoutes());
  app.use("/pengguna", penggunaRoutes);
  app.use("/anggota", anggotaRoutes);
  app.use("/absensi", absensiRoutes);

  // 4. 404 & error handler terpusat
  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
};

export default buatApp;
