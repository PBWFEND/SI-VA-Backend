import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import express from "express";
import app from "../src/app.ts";
import { prisma } from "../src/config/client.ts";
import { EnvValidationError, validateEnv } from "../src/config/env.ts";
import { createProcessLifecycleHandlers } from "../src/config/shutdown.ts";
import { AppError } from "../src/errors/AppError.ts";
import { mapPrismaError } from "../src/errors/prismaErrorMapper.ts";
import { createLogger, type LogEntry } from "../src/logger/logger.ts";
import { REDACTED_VALUE, redactSensitiveData } from "../src/logger/redact.ts";
import { createErrorHandler } from "../src/middleware/errorHandler.ts";
import { createRequestLogger } from "../src/middleware/requestLogger.ts";

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("Pertemuan 12 — Ketahanan Operasional Backend Absensi", () => {
  let server: ReturnType<typeof app.listen>;
  let baseUrl = "";
  let existingAnggotaId = 1;

  before(async () => {
    const anggota = await prisma.anggota.findFirst();
    assert.ok(anggota, "Database harus memiliki minimal satu data anggota");
    existingAnggotaId = anggota.id;

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prisma.$disconnect();
  });

  it("1. Request berhasil (GET /health, GET /absensi, CRUD penuh POST -> GET /api/absensi/:id -> PATCH -> DELETE)", async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const reqId = healthRes.headers.get("x-request-id");
    assert.ok(reqId && UUID_V4_REGEX.test(reqId), "X-Request-Id harus UUID v4");

    const listRes = await fetch(`${baseUrl}/absensi`);
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as {
      success: boolean;
      data: unknown[];
    };
    assert.equal(listBody.success, true);
    assert.ok(Array.isArray(listBody.data));

    // POST absensi baru (sementara untuk verifikasi CRUD lalu dihapus)
    const createRes = await fetch(`${baseUrl}/absensi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anggotaId: existingAnggotaId,
        tanggal: "2026-11-30T00:00:00.000Z",
        waktuMasuk: "08:05",
        status: "Hadir",
        keterangan: "Pengujian otomatis Pertemuan 12",
      }),
    });
    assert.equal(createRes.status, 201);
    const createBody = (await createRes.json()) as {
      success: boolean;
      data: { id: number; status: string };
    };
    assert.equal(createBody.success, true);
    const createdId = createBody.data.id;

    try {
      // Latihan 1: GET /api/absensi/:id berhasil
      const detailRes = await fetch(`${baseUrl}/api/absensi/${createdId}`);
      assert.equal(detailRes.status, 200);
      const detailBody = (await detailRes.json()) as {
        success: boolean;
        data: { id: number };
      };
      assert.equal(detailBody.data.id, createdId);

      // PATCH /api/absensi/:id berhasil
      const patchRes = await fetch(`${baseUrl}/api/absensi/${createdId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Izin",
          keterangan: "Diperbarui saat pengujian Pertemuan 12",
        }),
      });
      assert.equal(patchRes.status, 200);
      const patchBody = (await patchRes.json()) as {
        success: boolean;
        data: { status: string };
      };
      assert.equal(patchBody.data.status, "Izin");
    } finally {
      // DELETE /api/absensi/:id agar database tetap bersih
      const delRes = await fetch(`${baseUrl}/api/absensi/${createdId}`, {
        method: "DELETE",
      });
      assert.equal(delRes.status, 204);
    }
  });

  it("2. Latihan 1: GET /api/absensi/:id mengembalikan 404 NOT_FOUND saat data tidak ditemukan", async () => {
    const res = await fetch(`${baseUrl}/api/absensi/999999`);
    assert.equal(res.status, 404);
    const reqId = res.headers.get("x-request-id");
    assert.ok(reqId && UUID_V4_REGEX.test(reqId));

    const body = (await res.json()) as {
      success: boolean;
      message: string;
      code: string;
      requestId: string;
    };
    assert.equal(body.success, false);
    assert.equal(body.code, "NOT_FOUND");
    assert.equal(body.message, "Data absensi tidak ditemukan");
    assert.equal(body.requestId, reqId);
  });

  it("3. Validasi input & JSON malformed mengembalikan 400 VALIDATION_ERROR", async () => {
    const invalidIdRes = await fetch(`${baseUrl}/api/absensi/bukan-angka`);
    assert.equal(invalidIdRes.status, 400);
    const invalidIdBody = (await invalidIdRes.json()) as { code: string };
    assert.equal(invalidIdBody.code, "VALIDATION_ERROR");

    const invalidBodyRes = await fetch(`${baseUrl}/absensi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ anggotaId: -1, status: "Libur" }),
    });
    assert.equal(invalidBodyRes.status, 400);
    const invalidBodyJson = (await invalidBodyRes.json()) as { code: string };
    assert.equal(invalidBodyJson.code, "VALIDATION_ERROR");

    const malformedRes = await fetch(`${baseUrl}/absensi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid-json",
    });
    assert.equal(malformedRes.status, 400);
    const malformedJson = (await malformedRes.json()) as { code: string };
    assert.equal(malformedJson.code, "VALIDATION_ERROR");
  });

  it("4. Latihan 2: AppError.forbidden dipetakan menjadi HTTP 403 FORBIDDEN oleh centralized error handler", async () => {
    const testApp = express();
    const capturedLogs: string[] = [];
    const testLogger = createLogger({
      level: "warn",
      writeOut: (line) => capturedLogs.push(line),
      writeErr: (line) => capturedLogs.push(line),
    });

    testApp.use(createRequestLogger(testLogger));
    testApp.get("/forbidden-check", () => {
      throw AppError.forbidden("Akses ditolak: Anda tidak memiliki izin");
    });
    testApp.use(createErrorHandler({ isProduction: true, logger: testLogger }));

    const localServer = await new Promise<ReturnType<typeof testApp.listen>>(
      (resolve) => {
        const s = testApp.listen(0, () => resolve(s));
      }
    );

    try {
      const { port } = localServer.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}/forbidden-check`);
      assert.equal(res.status, 403);
      const body = (await res.json()) as {
        success: boolean;
        code: string;
        message: string;
      };
      assert.equal(body.success, false);
      assert.equal(body.code, "FORBIDDEN");
      assert.equal(body.message, "Akses ditolak: Anda tidak memiliki izin");
    } finally {
      await new Promise<void>((resolve) => localServer.close(() => resolve()));
    }
  });

  it("5. Prisma Error Mapping: P2025 -> 404 NOT_FOUND dan P2002 -> 409 CONFLICT tanpa membocorkan error mentah", async () => {
    // P2025 nyata dari database via PATCH & DELETE pada ID tidak ada
    const patchMissing = await fetch(`${baseUrl}/absensi/999999`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Hadir" }),
    });
    assert.equal(patchMissing.status, 404);
    const patchMissingJson = (await patchMissing.json()) as {
      success: boolean;
      code: string;
      message: string;
    };
    assert.equal(patchMissingJson.success, false);
    assert.equal(patchMissingJson.code, "NOT_FOUND");
    assert.ok(!patchMissingJson.message.includes("P2025"));

    // P2002 nyata dari database pada unique constraint Anggota.nim (dengan cleanup)
    const tempNim = `TEST-P2002-${Date.now()}`;
    const createdAnggota = await prisma.anggota.create({
      data: { nim: tempNim, nama: "Uji P2002", prodi: "Sistem Informasi" },
    });

    try {
      let caughtError: unknown;
      try {
        await prisma.anggota.create({
          data: { nim: tempNim, nama: "Duplikat", prodi: "Sistem Informasi" },
        });
      } catch (err) {
        caughtError = err;
      }

      const mapped = mapPrismaError(caughtError);
      assert.ok(mapped instanceof AppError);
      assert.equal(mapped.statusCode, 409);
      assert.equal(mapped.code, "CONFLICT");

      // Uji lewat errorHandler Express
      const p2002App = express();
      const silentLog = createLogger({
        level: "error",
        writeOut: () => {},
        writeErr: () => {},
      });
      p2002App.get("/p2002", () => {
        throw caughtError;
      });
      p2002App.use(createErrorHandler({ isProduction: true, logger: silentLog }));

      const s = await new Promise<ReturnType<typeof p2002App.listen>>((r) => {
        const srv = p2002App.listen(0, () => r(srv));
      });
      try {
        const { port } = s.address() as AddressInfo;
        const res = await fetch(`http://127.0.0.1:${port}/p2002`);
        assert.equal(res.status, 409);
        const body = (await res.json()) as { code: string; message: string };
        assert.equal(body.code, "CONFLICT");
        assert.ok(!body.message.includes("Unique constraint failed"));
      } finally {
        await new Promise<void>((r) => s.close(() => r()));
      }
    } finally {
      await prisma.anggota.delete({ where: { id: createdAnggota.id } });
    }
  });

  it("6. Error internal pada mode production tidak membocorkan stack trace ke client", async () => {
    const prodApp = express();
    const silentLog = createLogger({
      level: "error",
      writeOut: () => {},
      writeErr: () => {},
    });
    prodApp.get("/crash", () => {
      throw new Error("Koneksi rahasia gagal di line 42");
    });
    prodApp.use(createErrorHandler({ isProduction: true, logger: silentLog }));

    const s = await new Promise<ReturnType<typeof prodApp.listen>>((r) => {
      const srv = prodApp.listen(0, () => r(srv));
    });
    try {
      const { port } = s.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}/crash`);
      assert.equal(res.status, 500);
      const text = await res.text();
      assert.ok(!text.includes("Koneksi rahasia"));
      assert.ok(!text.includes("stack"));
      const parsed = JSON.parse(text) as { code: string; message: string };
      assert.equal(parsed.code, "INTERNAL_SERVER_ERROR");
      assert.equal(parsed.message, "Terjadi kesalahan pada server");
    } finally {
      await new Promise<void>((r) => s.close(() => r()));
    }
  });

  it("7. Latihan 3: Perbandingan LOG_LEVEL=warn vs LOG_LEVEL=debug dan pencatatan durasi request", async () => {
    const warnOutputs: LogEntry[] = [];
    const warnLogger = createLogger({
      level: "warn",
      writeOut: (line) => warnOutputs.push(JSON.parse(line) as LogEntry),
      writeErr: (line) => warnOutputs.push(JSON.parse(line) as LogEntry),
    });

    warnLogger.debug("pesan debug");
    warnLogger.info("pesan info");
    warnLogger.warn("pesan warn");
    warnLogger.error("pesan error");

    assert.deepEqual(
      warnOutputs.map((l) => l.level),
      ["warn", "error"]
    );

    const debugOutputs: LogEntry[] = [];
    const debugLogger = createLogger({
      level: "debug",
      writeOut: (line) => debugOutputs.push(JSON.parse(line) as LogEntry),
      writeErr: (line) => debugOutputs.push(JSON.parse(line) as LogEntry),
    });

    const logApp = express();
    logApp.use(createRequestLogger(debugLogger));
    logApp.get("/ping", (_req, res) => res.status(200).json({ ok: true }));

    const s = await new Promise<ReturnType<typeof logApp.listen>>((r) => {
      const srv = logApp.listen(0, () => r(srv));
    });
    try {
      const { port } = s.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}/ping`);
      assert.equal(res.status, 200);
      const reqId = res.headers.get("x-request-id");
      assert.ok(reqId);

      assert.equal(debugOutputs.length, 2);
      assert.equal(debugOutputs[0]?.level, "debug");
      assert.equal(debugOutputs[0]?.requestId, reqId);
      assert.equal(debugOutputs[1]?.level, "info");
      assert.equal(debugOutputs[1]?.requestId, reqId);
      const ctx = debugOutputs[1]?.context as {
        method: string;
        url: string;
        statusCode: number;
        durationMs: number;
      };
      assert.equal(ctx.method, "GET");
      assert.equal(ctx.url, "/ping");
      assert.equal(ctx.statusCode, 200);
      assert.equal(typeof ctx.durationMs, "number");
    } finally {
      await new Promise<void>((r) => s.close(() => r()));
    }
  });

  it("8. Latihan 4: Sensitive Data Redaction menyamarkan password, token, authorization, accessToken, dan refreshToken", () => {
    const rawLogs: string[] = [];
    const testLogger = createLogger({
      level: "info",
      writeOut: (line) => rawLogs.push(line),
      writeErr: (line) => rawLogs.push(line),
    });

    const secretPayload = {
      username: "della_kartika",
      password: "PasswordSuperRahasia!2026",
      token: "tok_abc123456",
      accessToken: "jwt.access.secret",
      refreshToken: "jwt.refresh.secret",
      headers: {
        Authorization: "Bearer rahasia-bearer-xyz",
      },
    };

    testLogger.info("Percobaan autentikasi pengguna", {
      requestId: "req-redact-001",
      context: secretPayload,
    });

    const serialized = rawLogs[0]!;
    assert.ok(!serialized.includes("PasswordSuperRahasia!2026"));
    assert.ok(!serialized.includes("tok_abc123456"));
    assert.ok(!serialized.includes("jwt.access.secret"));
    assert.ok(!serialized.includes("jwt.refresh.secret"));
    assert.ok(!serialized.includes("rahasia-bearer-xyz"));

    const parsed = JSON.parse(serialized) as {
      context: typeof secretPayload;
    };
    assert.equal(parsed.context.username, "della_kartika");
    assert.equal(parsed.context.password, REDACTED_VALUE);
    assert.equal(parsed.context.token, REDACTED_VALUE);
    assert.equal(parsed.context.accessToken, REDACTED_VALUE);
    assert.equal(parsed.context.refreshToken, REDACTED_VALUE);
    assert.equal(parsed.context.headers.Authorization, REDACTED_VALUE);

    const directRedacted = redactSensitiveData({
      authorization: "Bearer raw-token",
    }) as Record<string, unknown>;
    assert.equal(directRedacted.authorization, "[REDACTED]");
  });

  it("9. Latihan 5: Graceful shutdown, uncaughtException (exit 1), dan unhandledRejection (log aman)", async () => {
    const logs: LogEntry[] = [];
    const lifeLogger = createLogger({
      level: "debug",
      writeOut: (l) => logs.push(JSON.parse(l) as LogEntry),
      writeErr: (l) => logs.push(JSON.parse(l) as LogEntry),
    });

    let serverClosed = false;
    let dbDisconnected = false;
    let exitCode: number | undefined;

    const handlers = createProcessLifecycleHandlers({
      server: {
        close: (cb?: (err?: Error) => void) => {
          serverClosed = true;
          cb?.();
          return {} as never;
        },
      },
      disconnectDb: async () => {
        dbDisconnected = true;
      },
      logger: lifeLogger,
      timeoutMs: 1000,
      exit: (code) => {
        exitCode = code;
      },
    });

    handlers.handleUnhandledRejection(new Error("Async rejection terkendali"));
    assert.equal(handlers.isShuttingDown(), false);
    assert.equal(exitCode, undefined);

    await handlers.shutdown("SIGTERM", 0);
    assert.equal(serverClosed, true);
    assert.equal(dbDisconnected, true);
    assert.equal(exitCode, 0);

    // Uji uncaughtException memicu penghentian proses dengan exit code 1
    let crashExitCode: number | undefined;
    const crashHandlers = createProcessLifecycleHandlers({
      server: {
        close: (cb?: (err?: Error) => void) => {
          cb?.();
          return {} as never;
        },
      },
      disconnectDb: async () => {},
      logger: lifeLogger,
      timeoutMs: 1000,
      exit: (code) => {
        crashExitCode = code;
      },
    });

    crashHandlers.handleUncaughtException(new Error("Fatal crash"));
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(crashExitCode, 1);
  });

  it("10. Latihan 6: Validasi environment menolak konfigurasi tidak valid dan gagal saat startup tanpa membocorkan nilai rahasia", async () => {
    assert.throws(
      () =>
        validateEnv({
          NODE_ENV: "staging",
          PORT: "bukan-angka",
          DATABASE_URL: "",
          LOG_LEVEL: "verbose",
        }),
      (err: unknown) => {
        assert.ok(err instanceof EnvValidationError);
        assert.equal(err.errors.length, 4);
        assert.ok(!err.message.includes("bukan-angka"));
        assert.ok(!err.message.includes("verbose"));
        return true;
      }
    );

    // Uji startup nyata child process dengan environment tidak valid
    const childResult = await new Promise<{
      code: number | null;
      stdout: string;
      stderr: string;
    }>((resolve) => {
      const child = spawn(
        process.execPath,
        ["--experimental-strip-types", "src/server.ts"],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            NODE_ENV: "invalid_mode",
            PORT: "99999",
            DATABASE_URL: "invalid-db-url",
            LOG_LEVEL: "trace",
          },
        }
      );

      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => {
        stdout += d.toString();
      });
      child.stderr.on("data", (d) => {
        stderr += d.toString();
      });
      child.on("close", (code) => resolve({ code, stdout, stderr }));
    });

    assert.equal(childResult.code, 1);
    assert.equal(childResult.stdout, "");
    assert.ok(childResult.stderr.includes("konfigurasi environment tidak valid"));
    assert.ok(!childResult.stderr.includes("invalid-db-url"));
  });
});
