/**
 * Latihan Individu Pertemuan 12 — Nabilla Natasya Putri (240160221029)
 * Menjalankan dan membuktikan ke-6 skenario Latihan P12 langsung terhadap modul tugas-ketahanan.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import { resolve } from "node:path";

const tugasDir = resolve(import.meta.dirname, "../tugas-ketahanan");
process.env.DATABASE_URL = `file:${resolve(tugasDir, "prisma/dev.db").replace(/\\/g, "/")}`;
process.env.JWT_SECRET = process.env.JWT_SECRET || "nabilla-natasya-pertemuan-12-latihan-secret-2026-min32";
process.env.LOG_LEVEL = "warn";

const { createApp } = await import("../tugas-ketahanan/app.ts");
const { prisma } = await import("../tugas-ketahanan/src/config/client.ts");
const { muatKonfigurasi } = await import("../tugas-ketahanan/src/config/env.ts");
const { forbiddenError } = await import("../tugas-ketahanan/src/errors/app-error.ts");
const { buatLogger } = await import("../tugas-ketahanan/src/logger/logger.ts");
const { buatToken } = await import("../tugas-ketahanan/src/service/token.service.ts");

const kirim = (
  socketPath: string,
  method: string,
  path: string,
  headers: Record<string, string> = {}
): Promise<{ status: number; headers: http.IncomingHttpHeaders; json: Record<string, unknown> }> =>
  new Promise((resolveReq, reject) => {
    const req = http.request({ socketPath, method, path, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        resolveReq({
          status: res.statusCode ?? 0,
          headers: res.headers,
          json: JSON.parse(text) as Record<string, unknown>,
        });
      });
    });
    req.on("error", reject);
    req.end();
  });

const jalankan = async () => {
  console.log("=== LATIHAN INDIVIDU PERTEMUAN 12 ===");

  const pipePath = `\\\\.\\pipe\\latihan-12-${process.pid}`;
  const app = createApp({
    enableRateLimit: false,
    extraRoutes: (exp) => {
      exp.get("/latihan-forbidden", () => {
        throw forbiddenError("Akses khusus pengurus organisasi");
      });
    },
  });
  const server = http.createServer(app);
  await new Promise<void>((r) => server.listen(pipePath, r));

  try {
    const token = buatToken({ sub: 1, role: "mahasiswa" });

    // Latihan 1: Endpoint GET /absensi/:id yang mengembalikan AppError NOT_FOUND
    const lat1 = await kirim(pipePath, "GET", "/absensi/999999", {
      authorization: `Bearer ${token}`,
    });
    assert.equal(lat1.status, 404);
    assert.equal(lat1.json["code"], "NOT_FOUND");
    console.log("Latihan 1 PASS | GET /absensi/999999 ->", lat1.status, lat1.json["code"], "requestId:", lat1.json["requestId"]);

    // Latihan 2: Kode error baru FORBIDDEN + factory forbiddenError + errorHandler -> 403
    const lat2 = await kirim(pipePath, "GET", "/latihan-forbidden");
    assert.equal(lat2.status, 403);
    assert.equal(lat2.json["code"], "FORBIDDEN");
    console.log("Latihan 2 PASS | FORBIDDEN ->", lat2.status, lat2.json["code"]);

    // Latihan 3: LOG_LEVEL=warn vs LOG_LEVEL=debug
    const outDebug: string[] = [];
    const errDebug: string[] = [];
    const loggerDebug = buatLogger("debug", { stdout: (s) => outDebug.push(s), stderr: (s) => errDebug.push(s) });
    loggerDebug.debug("trace-1");
    loggerDebug.info("info-1");
    loggerDebug.warn("warn-1");

    const outWarn: string[] = [];
    const errWarn: string[] = [];
    const loggerWarn = buatLogger("warn", { stdout: (s) => outWarn.push(s), stderr: (s) => errWarn.push(s) });
    loggerWarn.debug("trace-2");
    loggerWarn.info("info-2");
    loggerWarn.warn("warn-2");

    assert.equal(outDebug.length, 2);
    assert.equal(errDebug.length, 1);
    assert.equal(outWarn.length, 0);
    assert.equal(errWarn.length, 1);
    console.log("Latihan 3 PASS | debug emits:", outDebug.length + errDebug.length, "| warn emits:", outWarn.length + errWarn.length);

    // Latihan 4: Redaksi field password pada log
    const outRedaksi: string[] = [];
    const loggerInfo = buatLogger("info", { stdout: (s) => outRedaksi.push(s) });
    loggerInfo.info("percobaan login", { email: "nabilla@example.com", password: "RahasiaSuper123" });
    const logObj = JSON.parse(outRedaksi[0]!) as Record<string, unknown>;
    assert.equal(logObj["password"], "[REDACTED]");
    console.log("Latihan 4 PASS | log dengan password teredaksi:", outRedaksi[0]!.trim());

    // Latihan 6: Env tidak valid menolak saat startup (PORT=abc)
    assert.throws(() => muatKonfigurasi({ PORT: "abc", DATABASE_URL: "file:./prisma/dev.db", JWT_SECRET: "x".repeat(32) }), /PORT/);
    const envPath = resolve(tugasDir, "src/config/env.ts");
    const sub = spawnSync(process.execPath, ["--experimental-strip-types", envPath], {
      cwd: tugasDir,
      env: { ...process.env, PORT: "abc", DATABASE_URL: "file:./prisma/dev.db", JWT_SECRET: "x".repeat(32) },
      encoding: "utf8",
    });
    assert.notEqual(sub.status, 0);
    assert.match(sub.stderr, /PORT/);
    console.log("Latihan 6 PASS | Startup gagal dengan pesan jelas saat PORT=abc");
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
    await prisma.$disconnect();
  }
};

await jalankan();
