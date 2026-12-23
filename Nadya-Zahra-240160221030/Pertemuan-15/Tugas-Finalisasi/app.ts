import express from "express";
import { ambilKonfigurasi } from "./src/config/env.ts";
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
import { docsRoutes } from "./src/routes/docs.routes.ts";
import { buatHealthRoutes } from "./src/routes/health.routes.ts";
import { penggunaRoutes } from "./src/routes/pengguna.routes.ts";

export const buatApp = (mulaiPada: number = Date.now()) => {
  const app = express();
  app.disable("x-powered-by");

  // 1. Korelasi request & security headers dipasang paling awal (berlaku juga pada 404/500).
  app.use(beriRequestId);
  app.use(securityHeaders);
  app.use(permissionsPolicy);
  app.use(corsTerbatas());
  app.use(catatAkses);
  app.use(buatPembatasiGlobal());

  // 2. Parsing JSON dengan batas ukuran untuk mencegah payload raksasa.
  app.use(express.json({ limit: "100kb" }));

  // 3. Endpoint dasar & kesehatan
  app.get("/", (request, response) => {
    const config = ambilKonfigurasi();
    response.status(200).json({
      success: true,
      project: "Sistem Informasi Absensi Organisasi",
      version: config.appVersion,
      message: "REST API Sistem Informasi Absensi Organisasi berjalan. Dokumentasi: /docs",
      requestId: (request as RequestBerId).requestId ?? "-",
    });
  });

  app.use("/", buatHealthRoutes(mulaiPada));
  app.use("/", docsRoutes);

  // 4. Route bisnis & autentikasi
  app.use("/auth", buatAuthRoutes());
  app.use("/pengguna", penggunaRoutes);
  app.use("/anggota", anggotaRoutes);
  app.use("/absensi", absensiRoutes);

  // 5. 404 & global error handler terpusat
  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
};

export default buatApp;
