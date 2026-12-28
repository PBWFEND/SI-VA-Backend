import express, { type Request, type Response } from "express";
import {
  securityHeadersMiddleware,
  corsMiddleware,
  globalLimiter,
} from "./src/middleware/security.middleware.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import authRouter from "./src/routes/auth.routes.ts";
import mahasiswaRouter from "./src/routes/mahasiswa.routes.ts";

const app = express();
app.disable("x-powered-by");

// 1. Security Headers, Request ID & Access Log (durasi)
app.use(securityHeadersMiddleware);
app.use(beriRequestId);
app.use(catatAkses);

// 2. CORS selektif & Global Rate Limiter
app.use(corsMiddleware);
app.use(globalLimiter);

// 3. Body parser JSON dengan batas ukuran 10KB
app.use(express.json({ limit: "10kb" }));

// Endpoint publik dasar
app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "REST API Ketahanan Operasional & Data Mahasiswa — Fauzan Zainul Arifin (240160221014)",
  });
});

app.get("/health", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Layanan server sehat dan lapisan ketahanan operasional aktif",
  });
});

// Mounting router domain utama
app.use("/auth", authRouter);
app.use("/mahasiswa", mahasiswaRouter);
app.use("/api/mahasiswa", mahasiswaRouter);

// 404 & Error Handler Terpusat (wajib paling akhir)
app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };
export default app;
