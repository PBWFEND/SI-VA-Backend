/**
 * Pertemuan 12 — Susunan aplikasi Express dengan observabilitas, keamanan berlapis, dan error handler terpusat.
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./src/config/client.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import {
  corsTerbatas,
  pembatasiAuth,
  pembatasiRequest,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import absensiRouter from "./src/routes/absensi.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";

export interface AppOptions {
  enableRateLimit?: boolean;
  enableAccessLog?: boolean;
  globalLimiter?: express.RequestHandler;
  authLimiter?: express.RequestHandler;
  extraRoutes?: (app: express.Express) => void;
}

export const createApp = (options: AppOptions = {}) => {
  const app = express();
  app.disable("x-powered-by");

  // 1. Korelasi request & pencatatan akses sebelum semua middleware lain
  app.use(beriRequestId);
  if (options.enableAccessLog !== false) {
    app.use(catatAkses);
  }

  // 2. Keamanan header, CORS selektif, dan rate limiting
  app.use(securityHeaders);
  app.use(corsTerbatas);

  if (options.enableRateLimit !== false) {
    app.use(options.globalLimiter ?? pembatasiRequest);
  }

  // 3. Pembatasan body JSON
  app.use(express.json({ limit: "100kb" }));

  // 4. Endpoint dasar & health check
  app.get("/", (_req: Request, res: Response) => {
    return res.status(200).json({
      success: true,
      message: "REST API Sistem Absensi dengan Error Handling, Logging & Ketahanan Operasional berjalan",
      project: "Pertemuan 12 — Error Handling, Logging, dan Konfigurasi",
      mahasiswa: {
        nama: "Nabilla Natasya Putri",
        nim: "240160221029",
        mataKuliah: "Pemrograman Berbasis Web Back End",
      },
    });
  });

  app.get("/api/health", async (_req: Request, res: Response) => {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      success: true,
      message: "API dan database terhubung",
    });
  });

  // 5. Router utama
  if (options.enableRateLimit !== false) {
    app.use("/auth", options.authLimiter ?? pembatasiAuth, authRoutes);
  } else {
    app.use("/auth", authRoutes);
  }
  app.use("/protected", protectedRoutes);
  app.use("/absensi", absensiRouter);

  if (options.extraRoutes) {
    options.extraRoutes(app);
  }

  // 6. Handler 404 & Error Handler terpusat di paling akhir
  app.use(tanganiTidakDitemukan);
  app.use(errorHandler);

  return app;
};

export const app = createApp();
