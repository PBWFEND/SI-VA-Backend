import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import express from "express";
import { AppError } from "../../src/errors/AppError.ts";
import { createLogger } from "../../src/logger/logger.ts";
import { createErrorHandler } from "../../src/middleware/errorHandler.ts";
import { createRequestLogger } from "../../src/middleware/requestLogger.ts";
import {
  assertRequestIdContract,
  disconnectTestDatabase,
  resetTestDatabase,
  startTestServer,
  stopTestServer,
} from "../helpers.ts";

interface SuccessResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ErrorResponse {
  success: boolean;
  message: string;
  code: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

interface AbsensiItem {
  id: number;
  status: string;
  keterangan: string | null;
  anggota?: {
    nama: string;
  };
}

describe("Integration Test — Latihan 1 sampai 5 Pertemuan 13", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    const handle = await startTestServer();
    server = handle.server;
    baseUrl = handle.baseUrl;
  });

  beforeEach(async () => {
    await resetTestDatabase();
  });

  after(async () => {
    await stopTestServer(server);
    await disconnectTestDatabase();
  });

  it("Latihan 1 — DELETE /api/absensi/:id mengembalikan 204 tanpa body dan 404 saat data tidak ditemukan", async () => {
    const deleteOk = await fetch(`${baseUrl}/api/absensi/2`, {
      method: "DELETE",
    });
    assert.equal(deleteOk.status, 204);
    assert.equal(await deleteOk.text(), "");

    const afterDelete = await fetch(`${baseUrl}/api/absensi/2`);
    assert.equal(afterDelete.status, 404);

    const deleteMissing = await fetch(`${baseUrl}/api/absensi/9999`, {
      method: "DELETE",
    });
    assert.equal(deleteMissing.status, 404);
    const bodyMissing = (await deleteMissing.json()) as ErrorResponse;
    assertRequestIdContract(deleteMissing, bodyMissing);
    assert.equal(bodyMissing.code, "NOT_FOUND");
  });

  it("Latihan 2 — Filter ?search pada GET /api/absensi tidak sensitif huruf besar/kecil", async () => {
    const lowerRes = await fetch(`${baseUrl}/api/absensi?search=praktikum`);
    const upperRes = await fetch(`${baseUrl}/api/absensi?search=PRAKTIKUM`);
    const mixedRes = await fetch(`${baseUrl}/api/absensi?search=PrAkTiKuM`);

    assert.equal(lowerRes.status, 200);
    assert.equal(upperRes.status, 200);
    assert.equal(mixedRes.status, 200);

    const lowerBody = (await lowerRes.json()) as SuccessResponse<AbsensiItem[]>;
    const upperBody = (await upperRes.json()) as SuccessResponse<AbsensiItem[]>;
    const mixedBody = (await mixedRes.json()) as SuccessResponse<AbsensiItem[]>;

    assert.equal(lowerBody.data.length, 1);
    assert.deepEqual(lowerBody.data, upperBody.data);
    assert.deepEqual(lowerBody.data, mixedBody.data);
    assert.equal(lowerBody.data[0]?.id, 1);
  });

  it("Latihan 3 — Pengujian Conflict Error memeriksa code CONFLICT (tidak bergantung teks message)", async () => {
    const conflictApp = express();
    const silentLogger = createLogger({
      level: "error",
      writeOut: () => {},
      writeErr: () => {},
    });
    conflictApp.use(createRequestLogger(silentLogger));
    conflictApp.get("/conflict-check", () => {
      throw AppError.conflict();
    });
    conflictApp.use(
      createErrorHandler({ isProduction: true, logger: silentLogger })
    );

    const srv = await new Promise<Server>((resolve) => {
      const s = conflictApp.listen(0, "127.0.0.1", () => resolve(s));
    });

    try {
      const { port } = srv.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}/conflict-check`);
      assert.equal(res.status, 409);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "CONFLICT");
      assert.ok(body.message.length > 0);
    } finally {
      await stopTestServer(srv);
    }
  });

  it("Latihan 4 — Validasi field keterangan 101 karakter ditolak dengan HTTP 400 VALIDATION_ERROR", async () => {
    const res = await fetch(`${baseUrl}/api/absensi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anggotaId: 1,
        tanggal: "2026-12-08T00:00:00.000Z",
        status: "Hadir",
        keterangan: "k".repeat(101),
      }),
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as ErrorResponse;
    assertRequestIdContract(res, body);
    assert.equal(body.success, false);
    assert.equal(body.code, "VALIDATION_ERROR");
    assert.deepEqual(body.details, {
      field: "keterangan",
      maxLength: 100,
      actualLength: 101,
    });
  });

  it("Latihan 5 — Test regresi melindungi batas maksimal 100 karakter agar tidak rusak (tepat 100 diterima, 101 ditolak)", async () => {
    const okRes = await fetch(`${baseUrl}/api/absensi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anggotaId: 2,
        tanggal: "2026-12-08T00:00:00.000Z",
        status: "Izin",
        keterangan: "b".repeat(100),
      }),
    });

    assert.equal(okRes.status, 201);
    const okBody = (await okRes.json()) as SuccessResponse<AbsensiItem>;
    assert.equal(okBody.success, true);
    assert.equal(okBody.data.keterangan?.length, 100);
  });
});
