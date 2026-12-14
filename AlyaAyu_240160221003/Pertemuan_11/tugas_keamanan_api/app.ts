import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "./client.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import { NotFoundError, ConflictError } from "./src/service/buku.service.ts";
import {
  beriRequestId,
  corsTerbatas,
  pembatasiRequest,
  securityHeaders,
  type RequestBerId,
} from "./src/middleware/security.middleware.ts";

const app = express();
app.disable("x-powered-by");

// Urutan keamanan: requestId, security headers, CORS selektif, rate limiter, parser body berbatas
app.use(beriRequestId);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    project: "Sistem Informasi Perpustakaan — Tugas Keamanan API (Pertemuan 11)",
    author: "Alya Ayu Meysha (240160221003)",
    endpoints: [
      "/health",
      "/api/health",
      "/auth/register",
      "/auth/login",
      "/protected/me",
      "/protected/pengguna",
      "/buku",
      "/anggota",
    ],
  });
});

app.get("/health", (_req: Request, res: Response) => {
  return res.status(200).json({ success: true, data: { status: "up" } });
});

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ success: true, message: "API dan database terhubung" });
  } catch {
    return res.status(500).json({ success: false, message: "Koneksi database gagal" });
  }
});

app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  const id = (req as RequestBerId).requestId ?? "-";
  const tipeError = (err as { type?: string } | null)?.type;
  if (tipeError === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Body JSON tidak valid" });
  }
  if (tipeError === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Ukuran body melebihi batas" });
  }

  if (err instanceof NotFoundError || err instanceof ConflictError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  console.error(`[${id}] Unhandled Error:`, err instanceof Error ? err.message : err);
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };
export default app;
