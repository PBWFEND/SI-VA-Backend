/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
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
import { validasiDataRuang } from "./src/validation/ruang.validation.ts";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "64kb" }));
app.use(requestContext);

app.get("/health", (_req, res) => res.json({ success: true, layanan: "RuangLab Kampus API (UAS)" }));
app.get("/ready", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, database: "siap" });
  } catch (err) {
    next(err);
  }
});
app.get("/openapi.json", (_req, res) => res.json(dokumenOpenAPI));

app.get("/api/ruang", async (_req, res) => {
  const data = await prisma.ruang.findMany({ orderBy: { id: "asc" } });
  res.json({ success: true, data });
});

app.get("/api/ruang/:id", async (req, res, next) => {
  const ruang = await prisma.ruang.findUnique({ where: { id: Number(req.params.id) } });
  if (!ruang) return next(new AppError(404, "NOT_FOUND", "Ruang tidak ditemukan"));
  return res.json({ success: true, data: ruang });
});

app.post("/api/ruang", async (req, res, next) => {
  try {
    const valid = validasiDataRuang(req.body);
    const data = await prisma.ruang.create({ data: valid });
    return res.status(201).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
});

app.get("/api/reservasi", async (_req, res) => {
  const data = await prisma.reservasi.findMany({
    include: { ruang: true, pengguna: { select: { id: true, nama: true, email: true } } },
    orderBy: { id: "desc" },
  });
  res.json({ success: true, data });
});

app.use((_req, _res, next) => next(new AppError(404, "NOT_FOUND", "Endpoint tidak ditemukan")));
app.use(errorHandler);

export default app;
