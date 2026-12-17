import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "./client.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import {
  beriRequestId,
  pasangHelmet,
  corsTerbatas,
  pembatasiUmum,
  type RequestDenganId,
} from "./src/middleware/security.middleware.ts";

const app = express();
app.disable("x-powered-by");

// Lapisan keamanan paling awal agar 404, 429, dan 500 tetap terlindungi.
app.use(beriRequestId);
app.use(pasangHelmet);
app.use(corsTerbatas);
app.use(pembatasiUmum);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    project: "Sistem Informasi Perpustakaan",
    message: "REST API Perpustakaan (Pertemuan 11 - Keamanan API) berjalan",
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

app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  const requestId = (req as RequestDenganId).requestId ?? "-";

  if (typeof err === "object" && err !== null && "type" in err) {
    const bodyErr = err as { type?: string };
    if (bodyErr.type === "entity.too.large") {
      return res.status(413).json({
        success: false,
        message: "Ukuran request body melebihi batas 100kb",
        requestId,
      });
    }
    if (bodyErr.type === "entity.parse.failed") {
      return res.status(400).json({
        success: false,
        message: "Format JSON tidak valid",
        requestId,
      });
    }
  }

  console.error(`[${requestId}] Kesalahan aplikasi:`, err instanceof Error ? err.message : err);

  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
    requestId,
  });
});

export { app };
export default app;
