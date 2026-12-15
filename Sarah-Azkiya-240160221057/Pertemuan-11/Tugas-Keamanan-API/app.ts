import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "./client.ts";
import {
  beriRequestId,
  corsTerbatas,
  pembatasiRequest,
  securityHeaders,
  type RequestBerId,
} from "./src/middleware/security.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";

export const app = express();
app.disable("x-powered-by");

// 1. Security Headers, Request ID, CORS selektif, dan Rate Limiting paling awal
app.use(beriRequestId);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(pembatasiRequest);

// 2. Pembatasan ukuran payload JSON maksimal 100 KB
app.use(express.json({ limit: "100kb" }));

// 3. Endpoint kesehatan
app.get("/health", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Server Sistem Informasi Perpustakaan aktif",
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
      message: "Terjadi kesalahan pada server",
    });
  }
});

// 4. Routes utama
app.use("/api/auth", authRoutes);
app.use("/api/buku", bukuRoutes);

// 5. Middleware 404 (tetap membawa security header)
app.use((_req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

// 6. Error handler aman tanpa membocorkan stack trace / pesan internal DB
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);

  const reqId = (req as RequestBerId).requestId ?? "-";

  if (typeof err === "object" && err !== null && "type" in err) {
    const bodyErr = err as { type?: string };
    if (bodyErr.type === "entity.parse.failed") {
      return res.status(400).json({
        success: false,
        message: "Format JSON pada body tidak valid",
      });
    }
    if (bodyErr.type === "entity.too.large") {
      return res.status(413).json({
        success: false,
        message: "Ukuran body melebihi batas maksimal 100 KB",
      });
    }
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "statusCode" in err &&
    typeof (err as { statusCode: unknown }).statusCode === "number"
  ) {
    const customErr = err as { statusCode: number; message: string };
    return res.status(customErr.statusCode).json({
      success: false,
      message: customErr.message,
    });
  }

  console.error(
    `[${reqId}] Internal error:`,
    err instanceof Error ? err.message : "Unknown error"
  );

  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export default app;
