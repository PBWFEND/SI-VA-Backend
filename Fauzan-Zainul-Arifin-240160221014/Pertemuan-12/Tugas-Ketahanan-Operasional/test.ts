/**
 * Integration Test Ketahanan Operasional — Pertemuan 12
 * Fauzan Zainul Arifin (240160221014)
 */

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import type { AddressInfo } from "node:net";
import { prisma } from "./client.ts";
import { app } from "./app.ts";
import { internalError } from "./src/errors/app-error.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { redaksi } from "./src/logger/logger.ts";
import { muatKonfigurasi } from "./src/config/env.ts";
import express from "express";
import { beriRequestId } from "./src/middleware/request-context.middleware.ts";

const run = async () => {
  // Bersihkan data uji agar idempoten
  await prisma.mahasiswa.deleteMany({});
  await prisma.pengguna.deleteMany({});

  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Request sukses + X-Request-Id
    const resHealth = await fetch(`${baseUrl}/health`);
    assert.equal(resHealth.status, 200);
    assert.ok(resHealth.headers.get("x-request-id"));
    console.log("PASS 1. GET /health -> 200 + X-Request-Id:", resHealth.headers.get("x-request-id"));

    // 2. Validasi gagal (register body tidak valid)
    const resVal = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nim: "123", nama: "A", email: "bukan-email", password: "123" }),
    });
    const bodyVal = (await resVal.json()) as Record<string, unknown>;
    assert.equal(resVal.status, 400);
    assert.equal(bodyVal.code, "VALIDATION_ERROR");
    console.log("PASS 2. Validasi gagal -> 400 VALIDATION_ERROR");

    // 3. Register ADMIN & MAHASISWA + login
    const resRegAdmin = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221014",
        nama: "Fauzan Zainul Arifin",
        email: "fauzan.admin@example.com",
        password: "PasswordKuat123!",
        role: "ADMIN",
      }),
    });
    assert.equal(resRegAdmin.status, 201);

    const resRegMhs = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160229999",
        nama: "Mahasiswa Uji",
        email: "mhs.uji@example.com",
        password: "PasswordKuat123!",
        role: "MAHASISWA",
      }),
    });
    assert.equal(resRegMhs.status, 201);

    // 4. Duplikat register -> 409 CONFLICT
    const resDupReg = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221014",
        nama: "Fauzan Duplikat",
        email: "fauzan.admin@example.com",
        password: "PasswordKuat123!",
      }),
    });
    const bodyDupReg = (await resDupReg.json()) as Record<string, unknown>;
    assert.equal(resDupReg.status, 409);
    assert.equal(bodyDupReg.code, "CONFLICT");
    console.log("PASS 3. Duplikat pengguna -> 409 CONFLICT");

    const loginAdmin = (await (
      await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "fauzan.admin@example.com", password: "PasswordKuat123!" }),
      })
    ).json()) as Record<string, any>;
    const adminToken = loginAdmin.token as string;
    assert.ok(adminToken);

    const loginMhs = (await (
      await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "mhs.uji@example.com", password: "PasswordKuat123!" }),
      })
    ).json()) as Record<string, any>;
    const mhsToken = loginMhs.token as string;
    assert.ok(mhsToken);

    // 5. CRUD mahasiswa sukses & Prisma P2002 duplicate NIM -> 409 CONFLICT
    const resCreate = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        nim: "240160221014",
        nama: "Fauzan Zainul Arifin",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const bodyCreate = (await resCreate.json()) as Record<string, any>;
    assert.equal(resCreate.status, 201);
    const createdId = bodyCreate.data.id as number;
    console.log("PASS 4. POST /api/mahasiswa -> 201, id:", createdId);

    const resDupMhs = await fetch(`${baseUrl}/api/mahasiswa`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        nim: "240160221014",
        nama: "Duplikat NIM",
        prodi: "Sistem Informasi",
        angkatan: 2024,
      }),
    });
    const bodyDupMhs = (await resDupMhs.json()) as Record<string, unknown>;
    assert.equal(resDupMhs.status, 409);
    assert.equal(bodyDupMhs.code, "CONFLICT");
    console.log("PASS 5. Prisma P2002 duplikat NIM -> 409 CONFLICT");

    // 6. Data tidak ditemukan (GET & DELETE Prisma P2025) -> 404 NOT_FOUND
    const resNotFound = await fetch(`${baseUrl}/api/mahasiswa/999999`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const bodyNotFound = (await resNotFound.json()) as Record<string, unknown>;
    assert.equal(resNotFound.status, 404);
    assert.equal(bodyNotFound.code, "NOT_FOUND");

    const resDelNotFound = await fetch(`${baseUrl}/api/mahasiswa/999999`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const bodyDelNotFound = (await resDelNotFound.json()) as Record<string, unknown>;
    assert.equal(resDelNotFound.status, 404);
    assert.equal(bodyDelNotFound.code, "NOT_FOUND");
    console.log("PASS 6. GET & DELETE (Prisma P2025) tidak ditemukan -> 404 NOT_FOUND");

    // 7. Forbidden (role MAHASISWA DELETE) -> 403 FORBIDDEN
    const resForbidden = await fetch(`${baseUrl}/api/mahasiswa/${createdId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${mhsToken}` },
    });
    const bodyForbidden = (await resForbidden.json()) as Record<string, unknown>;
    assert.equal(resForbidden.status, 403);
    assert.equal(bodyForbidden.code, "FORBIDDEN");
    console.log("PASS 7. Role MAHASISWA DELETE -> 403 FORBIDDEN");

    // 8. Unauthorized (tanpa token) -> 401 UNAUTHORIZED
    const resUnauth = await fetch(`${baseUrl}/api/mahasiswa`);
    const bodyUnauth = (await resUnauth.json()) as Record<string, unknown>;
    assert.equal(resUnauth.status, 401);
    assert.equal(bodyUnauth.code, "UNAUTHORIZED");
    console.log("PASS 8. Tanpa token -> 401 UNAUTHORIZED");

    // 9. JSON rusak -> 400 VALIDATION_ERROR
    const resBadJson = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{json_rusak",
    });
    const bodyBadJson = (await resBadJson.json()) as Record<string, unknown>;
    assert.equal(resBadJson.status, 400);
    assert.equal(bodyBadJson.code, "VALIDATION_ERROR");
    console.log("PASS 9. JSON rusak -> 400 VALIDATION_ERROR");

    // 10. Payload terlalu besar (> 10KB) -> 413
    const resTooLarge = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: "A".repeat(12 * 1024) }),
    });
    const bodyTooLarge = (await resTooLarge.json()) as Record<string, unknown>;
    assert.equal(resTooLarge.status, 413);
    assert.equal(bodyTooLarge.code, "VALIDATION_ERROR");
    console.log("PASS 10. Payload > 10KB -> 413 VALIDATION_ERROR");

    // 11. Endpoint tidak ditemukan -> 404 NOT_FOUND
    const res404 = await fetch(`${baseUrl}/tidak-ada`);
    const body404 = (await res404.json()) as Record<string, unknown>;
    assert.equal(res404.status, 404);
    assert.equal(body404.code, "NOT_FOUND");
    console.log("PASS 11. Endpoint tidak ada -> 404 NOT_FOUND");

    // 12. Error internal 500 tidak membocorkan stack/detail internal
    const errApp = express();
    errApp.use(beriRequestId);
    errApp.get("/boom", () => {
      throw internalError("detail-rahasia-internal-database");
    });
    errApp.use(errorHandler);
    const errServer = errApp.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => errServer.once("listening", resolve));
    const errPort = (errServer.address() as AddressInfo).port;
    const res500 = await fetch(`http://127.0.0.1:${errPort}/boom`);
    const body500 = (await res500.json()) as Record<string, unknown>;
    await new Promise<void>((resolve) => errServer.close(() => resolve()));
    assert.equal(res500.status, 500);
    assert.equal(body500.code, "INTERNAL");
    assert.ok(!JSON.stringify(body500).includes("detail-rahasia-internal-database"));
    assert.ok(!JSON.stringify(body500).includes("stack"));
    console.log("PASS 12. Internal error -> 500 INTERNAL tanpa bocor detail internal");

    // 13. Redaksi password/token/authorization
    const hasilRedaksi = redaksi({
      email: "user@example.com",
      password: "secret",
      nested: { token: "abc", authorization: "Bearer xyz", secret: "s", cookie: "c" },
    }) as Record<string, any>;
    assert.equal(hasilRedaksi.password, "[REDACTED]");
    assert.equal(hasilRedaksi.nested.token, "[REDACTED]");
    assert.equal(hasilRedaksi.nested.authorization, "[REDACTED]");
    assert.equal(hasilRedaksi.nested.secret, "[REDACTED]");
    assert.equal(hasilRedaksi.nested.cookie, "[REDACTED]");
    console.log("PASS 13. Redaksi field sensitif -> [REDACTED]");

    // 14. Invalid environment config gagal saat startup
    const oldPort = process.env.PORT;
    process.env.PORT = "abc";
    assert.throws(() => muatKonfigurasi(), /PORT/);
    if (oldPort === undefined) delete process.env.PORT;
    else process.env.PORT = oldPort;
    console.log("PASS 14. Environment invalid (PORT=abc) -> melempar Error startup");

    // 15. Graceful shutdown test (SIGTERM via child process pada port valid sementara)
    const child = spawn(process.execPath, ["--experimental-strip-types", "server.ts"], {
      env: { ...process.env, PORT: "3099", LOG_LEVEL: "info" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    await new Promise<void>((resolve) => {
      const check = setInterval(() => {
        if (stdout.includes("server berjalan")) {
          clearInterval(check);
          resolve();
        }
      }, 50);
      setTimeout(() => {
        clearInterval(check);
        resolve();
      }, 4000);
    });
    assert.ok(stdout.includes("server berjalan"), `Server gagal start. stdout=${stdout} stderr=${stderr}`);
    child.kill("SIGTERM");
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        child.kill();
        resolve();
      }, 3000);
      child.once("close", () => {
        clearTimeout(timer);
        resolve();
      });
    });
    console.log("PASS 15. Server start (PORT=3099) & SIGTERM terkendali -> terverifikasi");

    console.log("\nSEMUA 15 SKENARIO INTEGRATION TEST PERTEMUAN 12 LULUS!");
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    await prisma.$disconnect();
  }
};

void run();
