import express, { type NextFunction, type Request, type Response } from "express";
import { config } from "./config.ts";
import { prisma } from "./client.ts";
import absensiRouter from "./routes/absensi.routes.ts";
import { requestContext, notFound, errorHandler } from "./middleware.ts";

const app = express();
app.disable("x-powered-by");
app.use(requestContext);

// Middleware CORS selektif menggunakan daftar origin tervalidasi dari config.corsOrigins
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  if (typeof origin === "string" && config.corsOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  next();
});

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req: Request, res: Response) =>
  res.status(200).json({
    success: true,
    message: "Latihan Individu Pertemuan 15 — Finalisasi & Deployment Production",
    author: "Marsya Nurdrianti (240160221022)",
    kelas: "SI-VA",
    allowedOrigins: config.corsOrigins,
  })
);

// Liveness: memastikan proses HTTP masih aktif tanpa bergantung pada database.
app.get("/health", (_req: Request, res: Response) => {
  return res.status(200).json({ status: "ok" });
});

// Readiness: siap menerima traffic bila query ke SQLite berhasil.
app.get("/ready", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: "ready", database: "connected" });
  } catch {
    return res.status(503).json({ status: "not_ready", database: "unavailable" });
  }
});

// Alias kompatibilitas health check.
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      success: true,
      message: "API dan database terhubung",
    });
  } catch (error) {
    console.error("HEALTH DATABASE ERROR:", error);
    return res.status(503).json({
      success: false,
      message: "Database tidak tersedia",
    });
  }
});

// Endpoint simulasi request lambat khusus pengujian graceful shutdown (SIGTERM / BATAS_TUTUP_MS).
app.get("/uji-lambat", async (req: Request, res: Response) => {
  const rawDelay = Number(req.query.delayMs ?? 1200);
  const delayMs = Number.isInteger(rawDelay) && rawDelay >= 50 && rawDelay <= 10_000 ? rawDelay : 1200;
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return res.status(200).json({
    success: true,
    message: "Request lambat selesai diproses dengan aman",
    delayMs,
  });
});

app.use("/api/absensi", absensiRouter);
app.use("/absensi", absensiRouter);
app.use(notFound);
app.use(errorHandler);

export { app };
export default app;
