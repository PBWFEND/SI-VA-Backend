import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import { peminjamanRoutes } from "./src/routes/peminjaman.routes.ts";
import { pengembalianRoutes } from "./src/routes/pengembalian.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { corsTerbatas, pembatasiRequest, securityHeaders } from "./src/middleware/security.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";

const app = express();
app.disable("x-powered-by");

app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(healthRoutes);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    project: "Sistem Informasi Perpustakaan — Final Project UAS (Pertemuan 16)",
    author: "Alya Ayu Meysha (240160221003)",
    endpoints: [
      "/health",
      "/ready",
      "/api/health",
      "/openapi.json",
      "/docs",
      "/auth/register",
      "/auth/login",
      "/protected/me",
      "/protected/pengguna",
      "/buku",
      "/anggota",
      "/peminjaman",
      "/pengembalian",
    ],
  });
});

app.use(docsRoutes);

app.get("/api/health", async (_req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({ success: true, message: "API dan database terhubung" });
});

app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);
app.use("/peminjaman", peminjamanRoutes);
app.use("/pengembalian", pengembalianRoutes);

app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };
export default app;
