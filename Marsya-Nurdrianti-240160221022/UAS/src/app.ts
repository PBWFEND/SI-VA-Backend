import express, { type Request, type Response } from "express";
import { getHealth, getReady } from "./controllers/health.controller.ts";
import { errorHandler, notFoundMiddleware } from "./middlewares/error-handler.ts";
import { requestContext } from "./middlewares/request-context.ts";
import {
  createApiRateLimiter,
  createCorsMiddleware,
  securityHeaders,
} from "./middlewares/security.ts";
import { createAbsensiRouter, createSesiRouter } from "./routes/absensi.routes.ts";
import {
  createAuthRouter,
  createMahasiswaRouter,
  createUserRouter,
} from "./routes/auth.routes.ts";
import { createDocsRouter } from "./routes/docs.routes.ts";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");

  app.use(securityHeaders);
  app.use(requestContext);
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: "100kb", strict: true }));

  app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: "UAS REST API Sistem Informasi Absensi Mahasiswa berjalan",
      author: "Marsya Nurdrianti (240160221022)",
      kelas: "SI-VA",
      docs: "/docs",
    });
  });

  app.get("/health", getHealth);
  app.get("/ready", getReady);
  app.use(createDocsRouter());

  app.use("/api", createApiRateLimiter());
  app.use("/api/auth", createAuthRouter());
  app.use("/api/users", createUserRouter());
  app.use("/api/mahasiswa", createMahasiswaRouter());
  app.use("/api/sesi", createSesiRouter());
  app.use("/api/absensi", createAbsensiRouter());

  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
