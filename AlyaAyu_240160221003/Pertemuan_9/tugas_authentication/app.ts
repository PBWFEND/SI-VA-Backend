import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "./client.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { NotFoundError, ConflictError } from "./src/service/buku.service.ts";

const app = express();
app.disable("x-powered-by");

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    project: "Sistem Informasi Perpustakaan — Tugas Authentication (Pertemuan 9)",
    author: "Alya Ayu Meysha (240160221003)",
    endpoints: ["/health", "/api/health", "/auth/register", "/auth/login", "/buku", "/anggota"],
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
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof NotFoundError || err instanceof ConflictError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  if (
    err instanceof SyntaxError &&
    typeof err === "object" &&
    err !== null &&
    "body" in err
  ) {
    return res.status(400).json({ success: false, message: "Format JSON tidak valid" });
  }

  console.error("Unhandled Error:", err instanceof Error ? err.message : err);
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };
export default app;
