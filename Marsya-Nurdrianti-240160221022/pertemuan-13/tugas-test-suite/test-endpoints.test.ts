// Test Suite Endpoint Utama — Sistem Informasi Absensi Mahasiswa
// Jalankan dari folder tugas-test-suite dengan Node.js >= 22.
// Backend berada di ../.. / pertemuan-12/tugas (sesuaikan jika struktur berbeda).

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { app } from "../../pertemuan-12/tugas/src/app.ts";
import { prisma } from "../../pertemuan-12/tugas/src/client.ts";
import type { Server } from "node:http";

const TEST_RUN = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
const BASE_NIM = `TEST-${TEST_RUN}`;
const BASE_PAYLOAD = {
  nim: BASE_NIM,
  namaMahasiswa: "Mahasiswa Test Suite",
  tanggal: "2026-12-20",
  waktuMasuk: "08:00",
  status: "Hadir",
  keterangan: "Data khusus pengujian otomatis",
};

let server: Server;
let baseUrl = "";
let fixtureId: number;
const createdIds: number[] = [];

async function json(response: Response): Promise<any> {
  const raw = await response.text();
  return raw ? JSON.parse(raw) : null;
}

async function createRecord(payload: typeof BASE_PAYLOAD): Promise<number> {
  const response = await fetch(`${baseUrl}/api/absensi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await json(response);
  assert.equal(response.status, 201, `Persiapan data gagal: ${JSON.stringify(body)}`);
  assert.equal(body.success, true);
  assert.ok(Number.isInteger(body.data?.id));
  createdIds.push(body.data.id);
  return body.data.id as number;
}

describe("Test Suite Endpoint Utama — API Absensi", () => {
  before(async () => {
    server = app.listen(0);
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    baseUrl = `http://127.0.0.1:${address.port}`;
    fixtureId = await createRecord(BASE_PAYLOAD);
  });

  after(async () => {
    // Pembersihan dibuat aman untuk pengulangan test.
    for (const id of createdIds) {
      await prisma.absensi.deleteMany({ where: { id } }).catch(() => undefined);
    }
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await prisma.$disconnect();
  });

  describe("1. GET /api/absensi — daftar absensi", () => {
    it("positif: mengambil daftar dan menemukan data uji", async () => {
      const response = await fetch(`${baseUrl}/api/absensi?nim=${encodeURIComponent(BASE_NIM)}`);
      const body = await json(response);

      assert.equal(response.status, 200);
      assert.equal(body.success, true);
      assert.ok(Array.isArray(body.data));
      assert.ok(body.data.some((item: any) => item.id === fixtureId));
    });

    it("negatif: menolak filter status yang tidak dikenal", async () => {
      const response = await fetch(`${baseUrl}/api/absensi?status=Libur`);
      const body = await json(response);

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });

    it("negatif: menolak filter tanggal yang tidak valid", async () => {
      const response = await fetch(`${baseUrl}/api/absensi?tanggal=bukan-tanggal`);
      const body = await json(response);

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  describe("2. GET /api/absensi/:id — detail absensi", () => {
    it("positif: mengambil detail berdasarkan ID yang tersedia", async () => {
      const response = await fetch(`${baseUrl}/api/absensi/${fixtureId}`);
      const body = await json(response);

      assert.equal(response.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.id, fixtureId);
      assert.equal(body.data.nim, BASE_NIM);
    });

    it("negatif: menolak ID dengan format bukan angka", async () => {
      const response = await fetch(`${baseUrl}/api/absensi/bukan-angka`);
      const body = await json(response);

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });

    it("negatif: mengembalikan 404 untuk ID yang tidak tersedia", async () => {
      const response = await fetch(`${baseUrl}/api/absensi/987654321`);
      const body = await json(response);

      assert.equal(response.status, 404);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
    });
  });

  describe("3. POST /api/absensi — membuat absensi", () => {
    it("positif: menerima payload absensi yang valid", async () => {
      const response = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...BASE_PAYLOAD,
          nim: `${BASE_NIM}-POST`,
        }),
      });
      const body = await json(response);
      if (body.data?.id) createdIds.push(body.data.id);

      assert.equal(response.status, 201);
      assert.equal(body.success, true);
      assert.equal(body.data.nim, `${BASE_NIM}-POST`);
      assert.equal(body.data.status, "Hadir");
    });

    it("negatif: menolak payload tanpa NIM", async () => {
      const response = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaMahasiswa: "Mahasiswa Tanpa NIM",
          tanggal: "2026-12-20",
          status: "Hadir",
        }),
      });
      const body = await json(response);

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });

    it("negatif: menolak status kehadiran di luar ketentuan", async () => {
      const response = await fetch(`${baseUrl}/api/absensi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...BASE_PAYLOAD,
          nim: `${BASE_NIM}-INVALID`,
          status: "Libur",
        }),
      });
      const body = await json(response);

      assert.equal(response.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, "VALIDATION_ERROR");
    });
  });

  it("kontrak response: error validasi memiliki success=false, code, message, dan requestId", async () => {
    const response = await fetch(`${baseUrl}/api/absensi/abc`, {
      headers: { "x-request-id": "test-contract-001" },
    });
    const body = await json(response);

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.code, "VALIDATION_ERROR");
    assert.equal(typeof body.message, "string");
    assert.equal(body.requestId, "test-contract-001");
    assert.equal(response.headers.get("x-request-id"), "test-contract-001");
  });

  it("repeatability: dua permintaan filter identik menghasilkan daftar ID dan total yang sama", async () => {
    const url = `${baseUrl}/api/absensi?nim=${encodeURIComponent(BASE_NIM)}`;
    const firstResponse = await fetch(url);
    const secondResponse = await fetch(url);
    const first = await json(firstResponse);
    const second = await json(secondResponse);

    assert.equal(firstResponse.status, 200);
    assert.equal(secondResponse.status, 200);
    assert.deepEqual(
      first.data.map((item: any) => item.id),
      second.data.map((item: any) => item.id),
    );
    assert.equal(first.total, second.total);
  });
});
