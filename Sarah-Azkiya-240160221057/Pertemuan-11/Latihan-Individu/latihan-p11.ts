/**
 * Latihan Individu Pertemuan 11 — Keamanan Backend & API
 * Mahasiswa: Sarah Azkiya (NIM: 240160221057)
 *
 * Menguji:
 * 1. Rate limit lebih ketat pada endpoint POST /api/buku (limit 3 request/window)
 * 2. Validasi panjang minimal judul (minimal 3 karakter) -> 400
 * 3. Uji Origin tidak terdaftar (https://evil.test) -> tidak ada Access-Control-Allow-Origin
 */
import assert from "node:assert/strict";
import { once } from "node:events";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Request, Response } from "express";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(
  path.resolve(__dirname, "../Tugas-Keamanan-API/package.json")
);

const express = require("express") as typeof import("express");
const cors = require("cors") as typeof import("cors");
const helmet = require("helmet") as typeof import("helmet").default;
const rateLimit = require("express-rate-limit") as typeof import("express-rate-limit").default;

const appLatihan = express();
appLatihan.disable("x-powered-by");
appLatihan.use(helmet());
appLatihan.use(
  cors({
    origin: (origin, callback) => {
      const whitelist = ["http://localhost:5173"];
      if (!origin) return callback(null, true);
      return callback(null, whitelist.includes(origin));
    },
  })
);
appLatihan.use(express.json({ limit: "100kb" }));

// 1. Rate limiter lebih ketat khusus POST /api/buku
const strictPostLimiter = rateLimit({
  windowMs: 15_000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan POST buku, coba lagi nanti",
  },
});

appLatihan.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "OK" });
});

appLatihan.post("/api/buku", strictPostLimiter, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const judul = typeof body?.judul === "string" ? body.judul.trim() : "";

  // 2. Validasi panjang minimal judul (minimal 3 karakter)
  if (judul.length < 3) {
    return res.status(400).json({
      success: false,
      message: "judul minimal harus terdiri dari 3 karakter",
    });
  }

  return res.status(201).json({
    success: true,
    data: { judul },
  });
});

async function run() {
  const server = appLatihan.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal dibuka");
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // Uji 3: Origin terdaftar vs tidak terdaftar
    const resAllowed = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(
      resAllowed.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );

    const resEvil = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(resEvil.headers.get("access-control-allow-origin"), null);
    console.log("[PASS] 1. Origin https://evil.test tidak diberi header Access-Control-Allow-Origin");

    // Uji 2: Panjang minimal judul (< 3 karakter) ditolak 400
    const resShort = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "AB" }),
    });
    assert.equal(resShort.status, 400);
    console.log("[PASS] 2. Judul 'AB' (< 3 karakter) ditolak dengan HTTP 400");

    // Uji 1: Rate limit ketat pada POST /api/buku (limit 3 -> request ke-4 menjadi 429)
    const r2 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Satu" }),
    });
    const r3 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Dua" }),
    });
    const r4 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Tiga" }),
    });

    assert.equal(r2.status, 201);
    assert.equal(r3.status, 201);
    assert.equal(r4.status, 429);
    console.log("[PASS] 3. Batas laju POST /api/buku aktif: request ke-4 mengembalikan HTTP 429");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
