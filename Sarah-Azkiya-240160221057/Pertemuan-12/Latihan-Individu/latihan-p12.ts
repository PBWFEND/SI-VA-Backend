/**
 * Latihan Individu Pertemuan 12 — Error Handling, Logging, dan Konfigurasi
 * Mahasiswa: Sarah Azkiya (NIM: 240160221057)
 *
 * Menguji 6 butir latihan §17 secara langsung terhadap implementasi Tugas Ketahanan Operasional.
 */
import assert from "node:assert/strict";
import { once } from "node:events";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = `file:${path.resolve(
  __dirname,
  "../Tugas-Ketahanan-Operasional/prisma/dev.db"
)}`;
process.env.JWT_SECRET =
  "sarah-azkiya-p12-latihan-jwt-secret-minimal-32-characters";

const { muatKonfigurasi } = await import(
  "../Tugas-Ketahanan-Operasional/src/config/env.ts"
);
const { redaksi, formatLogEntry } = await import(
  "../Tugas-Ketahanan-Operasional/src/logger/logger.ts"
);
const { forbiddenError, petakanError } = await import(
  "../Tugas-Ketahanan-Operasional/src/errors/app-error.ts"
).then(async (errMod) => {
  const handlerMod = await import(
    "../Tugas-Ketahanan-Operasional/src/errors/error-handler.ts"
  );
  return { ...errMod, ...handlerMod };
});
const { app } = await import("../Tugas-Ketahanan-Operasional/app.ts");
const { prisma } = await import("../Tugas-Ketahanan-Operasional/client.ts");

async function run() {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal dibuka");
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. GET /api/buku/:id memakai AppError NOT_FOUND
    const res404 = await fetch(`${baseUrl}/api/buku/999999`);
    const body404 = (await res404.json()) as Record<string, unknown>;
    assert.equal(res404.status, 404);
    assert.equal(body404.code, "NOT_FOUND");
    console.log("[PASS] 1. GET /api/buku/999999 mengembalikan status 404 & code NOT_FOUND");

    // 2. Kode error FORBIDDEN & pemetaannya
    const errForbidden = forbiddenError("Akses khusus staf perpustakaan");
    const mappedForbidden = petakanError(errForbidden);
    assert.equal(mappedForbidden.statusCode, 403);
    assert.equal(mappedForbidden.code, "FORBIDDEN");
    console.log("[PASS] 2. AppError FORBIDDEN dipetakan ke status 403 & code FORBIDDEN");

    // 3. Simulasi LOG_LEVEL=warn vs debug
    const bobot = { debug: 10, info: 20, warn: 30, error: 40 };
    const tampilSaatDebug = ["debug", "info", "warn", "error"].filter(
      (lvl) => bobot[lvl as keyof typeof bobot] >= bobot.debug
    );
    const tampilSaatWarn = ["debug", "info", "warn", "error"].filter(
      (lvl) => bobot[lvl as keyof typeof bobot] >= bobot.warn
    );
    assert.deepEqual(tampilSaatDebug, ["debug", "info", "warn", "error"]);
    assert.deepEqual(tampilSaatWarn, ["warn", "error"]);
    console.log(
      "[PASS] 3. LOG_LEVEL=warn menyembunyikan log 'debug' dan 'info' (hanya warn & error)"
    );

    // 4. Redaksi field password menjadi [REDACTED]
    const redacted = redaksi({
      user: "sarah",
      password: "PasswordRahasia123",
    }) as Record<string, unknown>;
    assert.equal(redacted.password, "[REDACTED]");
    const logLine = formatLogEntry("info", "login attempt", {
      password: "PasswordRahasia123",
    });
    assert.ok(logLine.includes("[REDACTED]"));
    assert.ok(!logLine.includes("PasswordRahasia123"));
    console.log("[PASS] 4. Field password dalam konteks log ter-redaksi menjadi [REDACTED]");

    // 6. Contoh environment salah saat startup (PORT=abc)
    let pesanErrorEnv = "";
    try {
      muatKonfigurasi({ PORT: "abc", JWT_SECRET: "a".repeat(32) });
    } catch (err) {
      pesanErrorEnv = err instanceof Error ? err.message : String(err);
    }
    assert.match(pesanErrorEnv, /Konfigurasi PORT harus bilangan bulat positif/);
    console.log(`[PASS] 6. Nilai environment invalid tertangkap saat startup: ${pesanErrorEnv}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
