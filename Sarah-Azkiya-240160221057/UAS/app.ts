import express from "express";
import {
  beriRequestId,
  catatAkses,
} from "./src/middleware/request-context.middleware.ts";
import {
  buatRateLimiter,
  corsTerbatas,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { createHealthRoutes, type ReadinessProbe } from "./src/routes/health.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { peminjamanRoutes } from "./src/routes/peminjaman.routes.ts";

export function createApp(cekDb?: ReadinessProbe) {
  const app = express();
  app.disable("x-powered-by");

  app.use(beriRequestId);
  app.use(catatAkses);
  app.use(securityHeaders);
  app.use(corsTerbatas);
  app.use(buatRateLimiter());
  app.use(express.json({ limit: "100kb" }));

  app.use("/", createHealthRoutes(cekDb));
  app.use("/", docsRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/buku", bukuRoutes);
  app.use("/api/anggota", anggotaRoutes);
  app.use("/api/peminjaman", peminjamanRoutes);

  app.use(notFoundMiddleware);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
export default app;
