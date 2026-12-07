/**
 * Pertemuan 14 — Susunan aplikasi Express dengan OpenAPI docs (/openapi.json & /docs),
 * keamanan berlapis, error handler terpusat, dan structured logging.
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
import { docsRoutes } from "./src/routes/docs.routes.ts";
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

  app.use(beriRequestId);
  if (options.enableAccessLog !== false) {
    app.use(catatAkses);
  }

  app.use(securityHeaders);
  app.use(corsTerbatas);

  if (options.enableRateLimit !== false) {
    app.use(options.globalLimiter ?? pembatasiRequest);
  }

  app.use(express.json({ limit: "100kb" }));

  // Dokumentasi OpenAPI 3.1.0 (/openapi.json & /docs)
  app.use(docsRoutes);

  app.get("/", (_req: Request, res: Response) => {
    return res.status(200).json({
      success: true,
      message: "REST API Sistem Absensi dengan Dokumentasi OpenAPI 3.1.0 & Integrasi Client berjalan",
      project: "Pertemuan 14 — Dokumentasi API dan Integrasi Client",
      docsUrl: "/docs",
      openApiUrl: "/openapi.json",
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

  app.use(tanganiTidakDitemukan);
  app.use(errorHandler);

  return app;
};

export const app = createApp();
