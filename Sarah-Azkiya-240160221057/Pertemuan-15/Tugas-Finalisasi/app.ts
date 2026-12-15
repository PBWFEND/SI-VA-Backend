import express from "express";
import helmet from "helmet";
import cors from "cors";
import { ambilKonfigurasi } from "./src/config/env.ts";
import {
  beriRequestId,
  catatAkses,
} from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { createHealthRoutes, type ReadinessProbe } from "./src/routes/health.routes.ts";

export function createApp(cekDb?: ReadinessProbe) {
  const app = express();
  app.disable("x-powered-by");

  app.use(beriRequestId);
  app.use(catatAkses);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        callback(null, ambilKonfigurasi().corsOrigin.includes(origin));
      },
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.use("/", createHealthRoutes(cekDb));
  app.use("/api/auth", authRoutes);
  app.use("/api/buku", bukuRoutes);

  app.use(notFoundMiddleware);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
export default app;
