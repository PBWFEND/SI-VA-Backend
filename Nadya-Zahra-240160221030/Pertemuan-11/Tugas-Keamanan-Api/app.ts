import express, { type Request, type Response } from "express";
import { getPrisma } from "./src/db.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import {
  beriRequestId,
  buatPembatasiGlobal,
  corsTerbatas,
  permissionsPolicy,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import { buatAbsensiRoutes } from "./src/routes/absensi.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { buatAuthRoutes } from "./src/routes/auth.routes.ts";
import { penggunaRoutes } from "./src/routes/pengguna.routes.ts";

export const buatApp = () => {
  const app = express();
  app.disable("x-powered-by");

  // Pasang X-Request-Id, security headers, CORS selektif, dan rate limit sebelum route.
  app.use(beriRequestId);
  app.use(securityHeaders);
  app.use(permissionsPolicy);
  app.use(corsTerbatas());
  app.use(buatPembatasiGlobal());

  app.use(express.json({ limit: "100kb" }));

  app.get("/", (_request: Request, response: Response) => {
    response.status(200).json({
      success: true,
      project: "Sistem Informasi Absensi Organisasi",
      module: "Pertemuan 11 - Keamanan Backend dan API",
    });
  });

  app.get("/api/health", async (_request: Request, response: Response) => {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      response.status(200).json({ success: true, message: "API dan database terhubung" });
    } catch {
      response.status(503).json({ success: false, message: "Koneksi database gagal" });
    }
  });

  app.use("/auth", buatAuthRoutes());
  app.use("/pengguna", penggunaRoutes);
  app.use("/anggota", anggotaRoutes);
  app.use("/absensi", buatAbsensiRoutes());

  app.use((_request: Request, response: Response) => {
    response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
  });

  app.use(errorHandler);

  return app;
};

export default buatApp;
