import express, { type NextFunction, type Request, type Response } from "express";
import { getPrisma } from "./client.ts";
import { absensiRoutes } from "./src/routes/absensi.routes.ts";
import { anggotaRoutes } from "./src/routes/anggota.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { ConflictError, NotFoundError } from "./src/service/absensi.service.ts";
import { AuthError } from "./src/service/auth.service.ts";

export const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    project: "Sistem Informasi Absensi Organisasi",
    module: "Pertemuan 9 - Authentication & CRUD",
  });
});

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    res.status(200).json({ success: true, message: "API dan database terhubung" });
  } catch {
    res.status(500).json({ success: false, message: "Koneksi database gagal" });
  }
});

// Authentication (Pertemuan 9)
app.use("/auth", authRoutes);

// CRUD Anggota & Absensi (dilanjutkan penuh dari Pertemuan 8 UTS)
app.use("/anggota", anggotaRoutes);
app.use("/absensi", absensiRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof AuthError || err instanceof NotFoundError || err instanceof ConflictError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }
  if (err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ success: false, message: "Format JSON tidak valid" });
    return;
  }
  console.error("Unhandled Error:", err instanceof Error ? err.message : "unknown");
  res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export default app;
