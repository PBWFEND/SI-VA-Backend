import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "./src/config/client.ts";
import { NotFoundError } from "./src/service/absensi.service.ts";
import absensiRouter from "./src/routes/absensi.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import {
  beriRequestId,
  corsTerbatas,
  pembatasiAuth,
  pembatasiRequest,
  securityHeaders,
  type RequestBerId,
} from "./src/middleware/security.middleware.ts";

export interface AppOptions {
  enableRateLimit?: boolean;
  globalLimiter?: express.RequestHandler;
  authLimiter?: express.RequestHandler;
}

export const createApp = (options: AppOptions = {}) => {
  const app = express();
  app.disable("x-powered-by");

  // 1. Middleware keamanan paling awal agar seluruh respons (termasuk 404 & 500) terlindungi
  app.use(beriRequestId);
  app.use(securityHeaders);
  app.use(corsTerbatas);

  if (options.enableRateLimit !== false) {
    app.use(options.globalLimiter ?? pembatasiRequest);
  }

  // 2. Pembatasan ukuran body JSON (maks 100kb) untuk mencegah resource exhaustion
  app.use(express.json({ limit: "100kb" }));

  // 3. Endpoint publik dasar
  app.get("/", (_req: Request, res: Response) => {
    return res.status(200).json({
      success: true,
      message: "REST API Sistem Absensi dengan Keamanan Berlapis berjalan",
      project: "Pertemuan 11 — Security Hardening API",
      mahasiswa: {
        nama: "Nabilla Natasya Putri",
        nim: "240160221029",
        mataKuliah: "Pemrograman Berbasis Web Back End",
      },
    });
  });

  app.get("/api/health", async (_req: Request, res: Response) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return res.status(200).json({
        success: true,
        message: "API dan database terhubung",
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Koneksi database gagal",
      });
    }
  });

  // 4. Router Auth (dengan rate limiter lebih ketat), Protected, dan Resource Absensi
  if (options.enableRateLimit !== false) {
    app.use("/auth", options.authLimiter ?? pembatasiAuth, authRoutes);
  } else {
    app.use("/auth", authRoutes);
  }
  app.use("/protected", protectedRoutes);
  app.use("/absensi", absensiRouter);

  // 5. Middleware 404
  app.use((_req: Request, res: Response) => {
    return res.status(404).json({
      success: false,
      message: "Endpoint tidak ditemukan",
    });
  });

  // 6. Global Error Handler tanpa membocorkan informasi internal
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }

    const requestId = (req as RequestBerId).requestId ?? "-";
    const bodyErr = err as Error & { type?: string; status?: unknown; statusCode?: unknown; code?: unknown };

    if (bodyErr.type === "entity.too.large") {
      return res.status(413).json({
        success: false,
        message: "Ukuran body melebihi batas maksimal 100kb",
      });
    }

    if (
      err instanceof SyntaxError &&
      typeof err === "object" &&
      err !== null &&
      "body" in err &&
      (bodyErr.status === 400 || bodyErr.statusCode === 400 || bodyErr.type === "entity.parse.failed")
    ) {
      return res.status(400).json({
        success: false,
        message: "Format JSON tidak valid",
      });
    }

    if (err instanceof NotFoundError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
    }

    if (bodyErr.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Data tidak ditemukan",
      });
    }

    console.error(`[${requestId}] Kesalahan aplikasi:`, err instanceof Error ? err.message : err);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  });

  return app;
};

export const app = createApp();
export default app;

