import express, { type Request, type Response } from "express";
import { prisma } from "./src/db/prisma.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import {
  beriRequestId,
  catatAkses,
  type RequestDenganKonteks,
} from "./src/middleware/request-context.middleware.ts";
import {
  pasangHelmet,
  corsTerbatas,
  pembatasiUmum,
} from "./src/middleware/security.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";

const app = express();
app.disable("x-powered-by");

app.use(beriRequestId);
app.use(catatAkses);
app.use(pasangHelmet);
app.use(corsTerbatas);
app.use(pembatasiUmum);
app.use(express.json({ limit: "100kb" }));

app.get("/", (req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    project: "Sistem Informasi Perpustakaan",
    message: "REST API Perpustakaan (Pertemuan 14 - OpenAPI & Integrasi Client) berjalan",
    requestId: (req as RequestDenganKonteks).requestId ?? "-",
  });
});

app.get("/api/health", async (req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  return res.status(200).json({
    success: true,
    message: "API dan database terhubung",
    requestId: (req as RequestDenganKonteks).requestId ?? "-",
  });
});

app.use("/", docsRoutes);
app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };
export default app;
