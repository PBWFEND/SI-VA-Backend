import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { requestContext } from "./src/middleware/request-context.middleware.ts";
import {
  securityHeaders,
  selectiveCors,
  createRateLimiter,
} from "./src/middleware/security.middleware.ts";
import authRoutes from "./src/routes/auth.routes.ts";
import mahasiswaRoutes from "./src/routes/mahasiswa.routes.ts";
import { notFoundError } from "./src/errors/app-error.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { prisma } from "./src/config/client.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const getOpenApiPath = (): string => {
  const direct = path.resolve(__dirname, "docs", "openapi.yaml");
  if (fs.existsSync(direct)) return direct;
  return path.resolve(__dirname, "..", "docs", "openapi.yaml");
};

export interface CreateAppOptions {
  corsOrigins?: string[];
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

export const createApp = (options: CreateAppOptions = {}) => {
  const app = express();
  app.disable("x-powered-by");

  const corsOrigins =
    options.corsOrigins ??
    (process.env.CORS_ORIGIN ?? "http://localhost:5173")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);

  app.use(requestContext);
  app.use(securityHeaders);
  app.use(selectiveCors(corsOrigins));
  app.use(createRateLimiter(options.rateLimitWindowMs ?? 60_000, options.rateLimitMax ?? 120));
  app.use(express.json({ limit: "10kb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      name: "REST API Manajemen Data Mahasiswa (UAS SI-VA-Backend)",
      version: "1.0.0",
      author: "Faishal Rizky Fadhilah (240160221013)",
      endpoints: {
        health: "GET /health",
        ready: "GET /ready",
        openapi: "GET /openapi.yaml",
        docs: "GET /docs",
        auth: "/api/auth (POST /register, POST /login)",
        mahasiswa: "/api/mahasiswa (GET, GET /:nim, POST, PATCH /:nim, DELETE /:nim)",
      },
    });
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      status: "ok",
      uptimeSec: Math.floor(process.uptime()),
    });
  });

  app.get("/ready", async (_req, res) => {
    try {
      await prisma.$queryRawUnsafe("SELECT 1");
      res.status(200).json({
        success: true,
        status: "ready",
        database: "ok",
      });
    } catch {
      res.status(503).json({
        success: false,
        status: "not_ready",
        database: "error",
      });
    }
  });

  app.get("/openapi.yaml", (_req, res, next) => {
    try {
      const yaml = fs.readFileSync(getOpenApiPath(), "utf8");
      res.setHeader("Content-Type", "application/yaml; charset=utf-8");
      res.status(200).send(yaml);
    } catch (err) {
      next(err);
    }
  });

  app.get("/docs", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.status(200).send(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Dokumentasi API - Manajemen Data Mahasiswa (UAS)</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #1f2937; }
    code { background: #f3f4f6; padding: 0.15rem 0.35rem; border-radius: 4px; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #d1d5db; padding: 0.5rem 0.75rem; text-align: left; }
    th { background: #f9fafb; }
  </style>
</head>
<body>
  <h1>REST API Manajemen Data Mahasiswa — UAS SI-VA-Backend</h1>
  <p>Author: <strong>Faishal Rizky Fadhilah</strong> (NIM: <code>240160221013</code>)</p>
  <p>Spesifikasi OpenAPI 3.1 tersedia di <a href="/openapi.yaml"><code>/openapi.yaml</code></a>.</p>
  <table>
    <thead><tr><th>Method</th><th>Path</th><th>Akses</th><th>Deskripsi</th></tr></thead>
    <tbody>
      <tr><td>GET</td><td><code>/health</code></td><td>Publik</td><td>Liveness check</td></tr>
      <tr><td>GET</td><td><code>/ready</code></td><td>Publik</td><td>Readiness check (cek koneksi database)</td></tr>
      <tr><td>POST</td><td><code>/api/auth/register</code></td><td>Publik</td><td>Registrasi pengguna baru</td></tr>
      <tr><td>POST</td><td><code>/api/auth/login</code></td><td>Publik</td><td>Login dan penerbitan JWT HS256</td></tr>
      <tr><td>GET</td><td><code>/api/mahasiswa</code></td><td>Auth (semua role)</td><td>Daftar mahasiswa (filter <code>prodi</code>, <code>angkatan</code>)</td></tr>
      <tr><td>GET</td><td><code>/api/mahasiswa/:nim</code></td><td>Auth (semua role)</td><td>Detail mahasiswa berdasarkan NIM</td></tr>
      <tr><td>POST</td><td><code>/api/mahasiswa</code></td><td><code>admin</code>, <code>staf</code></td><td>Tambah data mahasiswa</td></tr>
      <tr><td>PATCH</td><td><code>/api/mahasiswa/:nim</code></td><td><code>admin</code>, <code>staf</code></td><td>Perbarui data mahasiswa</td></tr>
      <tr><td>DELETE</td><td><code>/api/mahasiswa/:nim</code></td><td><code>admin</code></td><td>Hapus data mahasiswa</td></tr>
    </tbody>
  </table>
</body>
</html>`);
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/mahasiswa", mahasiswaRoutes);

  app.use((_req, _res, next) => {
    next(notFoundError("Endpoint tidak ditemukan"));
  });

  app.use(errorHandler);

  return app;
};

export const app = createApp();
export default app;
