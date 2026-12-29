import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import express from "express";
import { prisma } from "../../src/config/client.ts";
import { createLogger } from "../../src/logger/logger.ts";
import { createErrorHandler } from "../../src/middleware/errorHandler.ts";
import { createRequestLogger } from "../../src/middleware/requestLogger.ts";
import {
  assertRequestIdContract,
  disconnectTestDatabase,
  getTestAuthHeaders,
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
  details?: unknown;
}

interface AbsensiItem {
  id: number;
  anggotaId: number;
  tanggal: string;
  waktuMasuk: string | null;
  status: string;
  keterangan: string | null;
  anggota?: {
    id: number;
    nim: string;
    nama: string;
    prodi: string;
  };
}

describe("Integration Test — Endpoint Utama API Absensi", () => {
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

  describe("GET /api/absensi", () => {
    it("[Positif] mengembalikan daftar absensi awal (2 data) dan header X-Request-Id", async () => {
      const res = await fetch(`${baseUrl}/api/absensi`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 200);
      assertRequestIdContract(res);

      const body = (await res.json()) as SuccessResponse<AbsensiItem[]>;
      assert.equal(body.success, true);
      assert.equal(body.message, "Daftar absensi berhasil diambil");
      assert.equal(body.data.length, 2);
      assert.equal(body.data[0]?.anggota?.nama, "Marsya Nurdrianti");
    });

    it("[Negatif 1] menolak filter query status tidak valid dengan HTTP 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi?status=Libur`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
      assert.ok(body.details);
    });

    it("[Negatif 2] menolak query search melebihi 100 karakter dengan HTTP 400 VALIDATION_ERROR", async () => {
      const longQuery = "a".repeat(101);
      const res = await fetch(`${baseUrl}/api/absensi?search=${longQuery}`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("GET /api/absensi/:id", () => {
    it("[Positif] mengembalikan detail absensi sesuai ID yang tersedia", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/1`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 200);
      assertRequestIdContract(res);

      const body = (await res.json()) as SuccessResponse<AbsensiItem>;
      assert.equal(body.success, true);
      assert.equal(body.data.id, 1);
      assert.equal(body.data.status, "Hadir");
      assert.equal(body.data.anggota?.nim, "240160221008");
    });

    it("[Negatif 1] mengembalikan 404 NOT_FOUND saat ID absensi tidak ditemukan", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/9999`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 404);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
      assert.deepEqual(body.details, { id: 9999 });
    });

    it("[Negatif 2] mengembalikan 400 VALIDATION_ERROR saat parameter ID bukan bilangan bulat positif", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/bukan-angka`, {
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("POST /api/absensi", () => {
    it("[Positif] menambahkan data absensi baru dan mengembalikan 201 Created", async () => {
      const headers = getTestAuthHeaders("ADMIN");
      const res = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          anggotaId: 1,
          tanggal: "2026-12-08T00:00:00.000Z",
          waktuMasuk: "07:55",
          status: "Hadir",
          keterangan: "Hadir sesi praktikum testing REST API",
        }),
      });
      assert.equal(res.status, 201);
      assertRequestIdContract(res);

      const body = (await res.json()) as SuccessResponse<AbsensiItem>;
      assert.equal(body.success, true);
      assert.equal(body.data.anggotaId, 1);
      assert.equal(body.data.status, "Hadir");

      const listRes = await fetch(`${baseUrl}/api/absensi`, { headers });
      const listBody = (await listRes.json()) as SuccessResponse<AbsensiItem[]>;
      assert.equal(listBody.data.length, 3);
    });

    it("[Positif Regresi Batas] menerima keterangan sepanjang tepat 100 karakter", async () => {
      const tepat100 = "x".repeat(100);
      const res = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({
          anggotaId: 1,
          tanggal: "2026-12-08T00:00:00.000Z",
          status: "Hadir",
          keterangan: tepat100,
        }),
      });
      assert.equal(res.status, 201);
      const body = (await res.json()) as SuccessResponse<AbsensiItem>;
      assert.equal(body.data.keterangan?.length, 100);
    });

    it("[Negatif 1] menolak status absensi tidak valid dengan 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({
          anggotaId: 1,
          tanggal: "2026-12-08T00:00:00.000Z",
          status: "Bolos",
        }),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });

    it("[Negatif 2] menolak anggotaId tidak terdaftar (Prisma P2003) dengan 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({
          anggotaId: 99999,
          tanggal: "2026-12-08T00:00:00.000Z",
          status: "Hadir",
        }),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });

    it("[Negatif 3] menolak request JSON malformed dengan 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: "{ json-rusak",
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("PATCH /api/absensi/:id", () => {
    it("[Positif] memperbarui status dan keterangan absensi yang sudah ada", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/1`, {
        method: "PATCH",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Sakit",
          keterangan: "Sakit demam, surat menyusul",
        }),
      });
      assert.equal(res.status, 200);
      assertRequestIdContract(res);

      const body = (await res.json()) as SuccessResponse<AbsensiItem>;
      assert.equal(body.success, true);
      assert.equal(body.data.status, "Sakit");
      assert.equal(body.data.keterangan, "Sakit demam, surat menyusul");
    });

    it("[Negatif 1] mengembalikan 404 NOT_FOUND (Prisma P2025) saat mengubah ID yang tidak ada", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/9999`, {
        method: "PATCH",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Hadir" }),
      });
      assert.equal(res.status, 404);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
    });

    it("[Negatif 2] menolak body PATCH kosong dengan 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/1`, {
        method: "PATCH",
        headers: { ...getTestAuthHeaders("ADMIN"), "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("DELETE /api/absensi/:id", () => {
    it("[Positif] menghapus data absensi dengan 204 tanpa body dan data tidak lagi ditemukan", async () => {
      const headers = getTestAuthHeaders("ADMIN");
      const delRes = await fetch(`${baseUrl}/api/absensi/1`, {
        method: "DELETE",
        headers,
      });
      assert.equal(delRes.status, 204);
      assertRequestIdContract(delRes);
      assert.equal(await delRes.text(), "");

      const verifyRes = await fetch(`${baseUrl}/api/absensi/1`, { headers });
      assert.equal(verifyRes.status, 404);
    });

    it("[Negatif 1] mengembalikan 404 NOT_FOUND (Prisma P2025) saat menghapus ID tidak ada", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/9999`, {
        method: "DELETE",
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 404);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
    });

    it("[Negatif 2] menolak ID tidak valid pada DELETE dengan 400 VALIDATION_ERROR", async () => {
      const res = await fetch(`${baseUrl}/api/absensi/0`, {
        method: "DELETE",
        headers: getTestAuthHeaders("ADMIN"),
      });
      assert.equal(res.status, 400);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("Penanganan Kegagalan Server/DB & Route Tidak Dikenal", () => {
    it("mengembalikan 404 NOT_FOUND untuk endpoint yang tidak tersedia", async () => {
      const res = await fetch(`${baseUrl}/api/tidak-tersedia`);
      assert.equal(res.status, 404);

      const body = (await res.json()) as ErrorResponse;
      assertRequestIdContract(res, body);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
    });

    it("memetakan Prisma P2002 nyata pada test.db menjadi 409 CONFLICT dan tidak membocorkan stack pada mode production", async () => {
      let prismaP2002: unknown;
      try {
        await prisma.anggota.create({
          data: {
            nim: "240160221008",
            nama: "Duplikat NIM",
            prodi: "Sistem Informasi",
          },
        });
      } catch (err) {
        prismaP2002 = err;
      }

      const isolatedApp = express();
      const silentLogger = createLogger({
        level: "error",
        writeOut: () => {},
        writeErr: () => {},
      });
      isolatedApp.use(createRequestLogger(silentLogger));
      isolatedApp.get("/simulasi-p2002", () => {
        throw prismaP2002;
      });
      isolatedApp.get("/simulasi-server-error", () => {
        throw new Error("Kegagalan koneksi database internal rahasia");
      });
      isolatedApp.use(
        createErrorHandler({ isProduction: true, logger: silentLogger })
      );

      const srv = await new Promise<Server>((resolve) => {
        const s = isolatedApp.listen(0, "127.0.0.1", () => resolve(s));
      });

      try {
        const { port } = srv.address() as AddressInfo;
        const p2002Res = await fetch(`http://127.0.0.1:${port}/simulasi-p2002`);
        assert.equal(p2002Res.status, 409);
        const p2002Body = (await p2002Res.json()) as ErrorResponse;
        assertRequestIdContract(p2002Res, p2002Body);
        assert.equal(p2002Body.code, "CONFLICT");

        const errRes = await fetch(
          `http://127.0.0.1:${port}/simulasi-server-error`
        );
        assert.equal(errRes.status, 500);
        const errText = await errRes.text();
        assert.ok(!errText.includes("rahasia"));
        const errBody = JSON.parse(errText) as ErrorResponse;
        assert.equal(errBody.code, "INTERNAL_SERVER_ERROR");
      } finally {
        await stopTestServer(srv);
      }
    });
  });
});
