/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import cors from "cors";
import express from "express";
import helmet from "helmet";
import { prisma } from "./prisma/client.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { AppError } from "./src/errors/app-error.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { requestContext } from "./src/middleware/request-context.middleware.ts";
import { validasiDataAlat } from "./src/validation/alat.validation.ts";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "64kb" }));
app.use(requestContext);

app.get("/health", (_req, res) => res.json({ success: true, layanan: "SaranaKampus API (UAS)" }));
app.get("/ready", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, database: "siap" });
  } catch (err) {
    next(err);
  }
});
app.get("/openapi.json", (_req, res) => res.json(dokumenOpenAPI));

app.get("/api/alat", async (_req, res) => {
  res.json({ success: true, data: await prisma.alat.findMany({ orderBy: { id: "asc" } }) });
});

app.get("/api/alat/:id", async (req, res, next) => {
  const alat = await prisma.alat.findUnique({ where: { id: Number(req.params.id) } });
  if (!alat) return next(new AppError(404, "NOT_FOUND", "Alat tidak ditemukan"));
  return res.json({ success: true, data: alat });
});

app.post("/api/alat", async (req, res, next) => {
  try {
    const valid = validasiDataAlat(req.body);
    return res.status(201).json({ success: true, data: await prisma.alat.create({ data: valid }) });
  } catch (err) {
    return next(err);
  }
});

app.get("/api/peminjaman", async (_req, res) => {
  const data = await prisma.peminjaman.findMany({
    include: { alat: true, pengguna: { select: { id: true, nama: true, email: true } } },
    orderBy: { id: "desc" },
  });
  res.json({ success: true, data });
});

app.use((_req, _res, next) => next(new AppError(404, "NOT_FOUND", "Endpoint tidak ditemukan")));
app.use(errorHandler);

export default app;
