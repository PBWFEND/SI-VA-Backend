import express, {
  type Request,
  type Response,
  type NextFunction
} 
from "express";

import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { prisma } from "./client.ts";
export { prisma };

import { menuRoutes } from "./src/routes/menu.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";

import { errorHandler } from "./src/errors/error-handler.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

import { openapi } from "./docs/openapi.ts";

const app = express();

const limiter: RequestHandler =
  konfigurasi.nodeEnv === "test"
    ? (_req, _res, next) => next()
    : rateLimit({
        windowMs: 1 * 60 * 1000,
        limit: 5,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
          success: false,
          message: "Terlalu banyak permintaan",
        },
      });


app.disable("x-powered-by");
app.use(helmet());
app.use(limiter);

app.use(cors({
  origin: konfigurasi.corsOrigin,
  credentials: true
}));

app.use(express.json({ limit: "10kb" }));

// Logging setiap permintaan ke server
app.use((request: Request, response: Response, next: NextFunction) => {
  logger.info("Permintaan API diterima", {
    method: request.method,
    url: request.originalUrl
  });

  next();
});

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    project: "Sistem Informasi Manajemen Baloh Kopi Adhikari",
    business: "Baloh Kopi Adhikari",
    creator: {
      nama: "Resa Khoerunnisa",
      nim: "240160221038",
      prodi: "Sistem Informasi"
    },
    message: "Project Pertemuan 15"
  });
});

app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "API berjalan",
    data: {
      status: "up"
    }
  });
});

app.get("/ready", async (_request: Request, response: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    response.status(200).json({
      success: true,
      message: "Aplikasi siap menerima permintaan",
      data: {
        status: "ready",
        database: "connected"
      }
    });
  } catch (error) {
    logger.error("Pemeriksaan readiness gagal", {
      error: error instanceof Error ? error.message : "Unknown error"
    });

    response.status(503).json({
      success: false,
      message: "Aplikasi belum siap",
      data: {
        status: "not_ready",
        database: "disconnected"
      }
    });
  }
});

// Dokumentasi OpenAPI dalam format JSON
app.get("/openapi.json", (_request: Request, response: Response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(openapi);
});

// Halaman dokumentasi API

app.get("/docs", (_request: Request, response: Response) => {
  const dokumentasi = JSON.stringify(openapi, null, 2)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  response.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dokumentasi API Baloh Kopi Adhikari</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 20px;
            background: #f8f5f0;
            color: #3e3025;
          }
          h1 { color: #70452b; }
          pre {
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            white-space: pre-wrap;
          }
          a { color: #70452b; }
        </style>
      </head>
      <body>
        <h1>Baloh Kopi Adhikari API</h1>
        <p>Dokumentasi REST API Sistem Informasi Manajemen Baloh Kopi Adhikari.</p>
        <p>Versi API: 1.0.0</p>
        <h2>Kontrak OpenAPI</h2>
        <p><a href="/openapi.json">Lihat OpenAPI JSON</a></p>
        <h2>Dokumentasi</h2>
        <pre>${dokumentasi}</pre>
      </body>
    </html>
  `);
});

app.use("/menu", menuRoutes);
app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);

// Endpoint tidak ditemukan
app.use((_request: Request, response: Response) => {
  response.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "Endpoint tidak ditemukan"
  });
});

// Penanganan error
app.use(errorHandler);

export { app };