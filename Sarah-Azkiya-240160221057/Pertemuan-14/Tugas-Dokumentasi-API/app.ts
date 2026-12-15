import express from "express";
import helmet from "helmet";
import cors from "cors";
import { ambilKonfigurasi } from "./src/config/env.ts";
import { prisma } from "./db.ts";
import {
  beriRequestId,
  catatAkses,
  type RequestBerId,
} from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";

export const app = express();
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

app.get("/api/health", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({
    success: true,
    message: "API dan database terhubung",
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.use("/", docsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/buku", bukuRoutes);
app.use("/api/anggota", anggotaRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export default app;
