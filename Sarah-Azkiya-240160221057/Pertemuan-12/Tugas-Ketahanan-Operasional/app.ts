import express from "express";
import { prisma } from "./client.ts";
import { securityHeaders, corsTerbatas } from "./src/middleware/security.middleware.ts";
import {
  beriRequestId,
  catatAkses,
  type RequestBerId,
} from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";

export const app = express();
app.disable("x-powered-by");

app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server Sistem Informasi Perpustakaan aktif",
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.get("/api/health", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({
    success: true,
    message: "API dan database terhubung",
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/buku", bukuRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export default app;
