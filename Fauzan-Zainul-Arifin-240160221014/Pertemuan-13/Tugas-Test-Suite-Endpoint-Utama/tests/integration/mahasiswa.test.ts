/**
 * Test suite integrasi endpoint utama mini project Manajemen Data Mahasiswa (P12).
 * Menguji 5 endpoint utama + /health + kontrak response (status, success, code,
 * details, X-Request-Id) menggunakan SQLite sementara yang terisolasi.
 */

import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  bersihkanDatabaseTest,
  daftarDanLogin,
  hapusDatabaseSementara,
  hentikanApp,
  jsonReq,
  kirim,
  mulaiApp,
  prisma,
} from "../helpers.ts";

let server: Server;
let baseUrl: string;
let adminToken: string;
let mhsToken: string;

const assertRequestIdMatch = (res: { headers: Headers; body: Record<string, unknown> }) => {
  const headerId = res.headers.get("x-request-id") ?? "";
  assert.match(headerId, /^[0-9a-f-]{36}$/);
  assert.equal(res.body.requestId, headerId);
};

before(async () => {
  const started = await mulaiApp();
  server = started.server;
  baseUrl = started.baseUrl;
  await bersihkanDatabaseTest();
  adminToken = await daftarDanLogin(baseUrl, {
    nim: "240160221014",
    nama: "Fauzan Zainul Arifin",
    email: "admin.test@example.com",
    role: "ADMIN",
  });
  mhsToken = await daftarDanLogin(baseUrl, {
    nim: "240160229002",
    nama: "Mahasiswa Uji",
    email: "mhs.test@example.com",
    role: "MAHASISWA",
  });
});

after(async () => {
  await hentikanApp(server);
  await hapusDatabaseSementara();
});

beforeEach(async () => {
  await prisma.mahasiswa.deleteMany({});
});

const buatMahasiswa = (token = adminToken, nim = "240160221099", nama = "Budi Santoso") =>
  kirim(
    baseUrl,
    "/api/mahasiswa",
    jsonReq("POST", { nim, nama, prodi: "Sistem Informasi", angkatan: 2024 }, token),
  );

describe("GET /health", () => {
  it("mengembalikan 200 dengan header X-Request-Id valid", async () => {
    const res = await kirim(baseUrl, "/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.match(res.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
  });
});

describe("GET /api/mahasiswa", () => {
  it("mengembalikan daftar kosong saat DB test bersih (positif)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.total, 0);
    assert.deepEqual(res.body.data, []);
  });

  it("menolak akses tanpa token dengan 401 UNAUTHORIZED (negatif)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa");
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "UNAUTHORIZED");
    assertRequestIdMatch(res);
  });

  it("menolak query search > 100 karakter dengan 400 VALIDATION_ERROR (negatif)", async () => {
    const res = await kirim(baseUrl, `/api/mahasiswa?search=${"x".repeat(101)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "VALIDATION_ERROR");
    assertRequestIdMatch(res);
  });
});

describe("POST /api/mahasiswa", () => {
  it("membuat data mahasiswa baru dengan role ADMIN (positif)", async () => {
    const res = await buatMahasiswa();
    const data = res.body.data as Record<string, unknown>;
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(data.nim, "240160221099");
    assert.equal(data.nama, "Budi Santoso");
  });

  it("menolak body tidak valid dengan 400 VALIDATION_ERROR dan details (negatif)", async () => {
    const res = await kirim(
      baseUrl,
      "/api/mahasiswa",
      jsonReq("POST", { nim: "123", nama: "A", prodi: "", angkatan: 1990 }, adminToken),
    );
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(res.body.details));
    assert.ok((res.body.details as unknown[]).length >= 3);
    assertRequestIdMatch(res);
  });

  it("menolak NIM duplikat (Prisma P2002) dengan 409 CONFLICT (negatif)", async () => {
    await buatMahasiswa();
    const res = await buatMahasiswa(adminToken, "240160221099", "Duplikat");
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "CONFLICT");
    assertRequestIdMatch(res);
  });

  it("menolak role MAHASISWA dengan 403 FORBIDDEN (negatif)", async () => {
    const res = await buatMahasiswa(mhsToken);
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "FORBIDDEN");
    assertRequestIdMatch(res);
  });
});

describe("GET /api/mahasiswa/:id", () => {
  it("mengembalikan detail mahasiswa yang sudah dibuat (positif)", async () => {
    const created = await buatMahasiswa();
    const id = (created.body.data as { id: number }).id;

    const res = await kirim(baseUrl, `/api/mahasiswa/${id}`, {
      headers: { Authorization: `Bearer ${mhsToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal((res.body.data as { id: number }).id, id);
  });

  it("mengembalikan 400 VALIDATION_ERROR untuk id bukan integer (negatif)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa/abc", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "VALIDATION_ERROR");
    assert.ok(res.body.details !== undefined);
    assertRequestIdMatch(res);
  });

  it("mengembalikan 404 NOT_FOUND untuk id yang tidak ada (negatif)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa/999999", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "NOT_FOUND");
    assertRequestIdMatch(res);
  });
});

describe("PUT /api/mahasiswa/:id", () => {
  it("memperbarui data mahasiswa dengan role ADMIN (positif)", async () => {
    const created = await buatMahasiswa();
    const id = (created.body.data as { id: number }).id;

    const res = await kirim(
      baseUrl,
      `/api/mahasiswa/${id}`,
      jsonReq("PUT", { nama: "Budi Diperbarui" }, adminToken),
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal((res.body.data as { nama: string }).nama, "Budi Diperbarui");
  });

  it("mengembalikan 404 NOT_FOUND (Prisma P2025) saat id tidak ada (negatif)", async () => {
    const res = await kirim(
      baseUrl,
      "/api/mahasiswa/999999",
      jsonReq("PUT", { nama: "Tidak Ada" }, adminToken),
    );
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "NOT_FOUND");
    assertRequestIdMatch(res);
  });

  it("menolak role MAHASISWA mengubah data dengan 403 FORBIDDEN (negatif)", async () => {
    const created = await buatMahasiswa();
    const id = (created.body.data as { id: number }).id;

    const res = await kirim(
      baseUrl,
      `/api/mahasiswa/${id}`,
      jsonReq("PUT", { nama: "Hack" }, mhsToken),
    );
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "FORBIDDEN");
    assertRequestIdMatch(res);
  });
});

describe("DELETE /api/mahasiswa/:id", () => {
  it("menghapus data mahasiswa dengan role ADMIN (positif)", async () => {
    const created = await buatMahasiswa();
    const id = (created.body.data as { id: number }).id;

    const res = await kirim(baseUrl, `/api/mahasiswa/${id}`, jsonReq("DELETE", undefined, adminToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal((res.body.data as { id: number }).id, id);

    const cek = await kirim(baseUrl, `/api/mahasiswa/${id}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(cek.status, 404);
    assert.equal(cek.body.code, "NOT_FOUND");
  });

  it("mengembalikan 404 NOT_FOUND (Prisma P2025) saat id tidak ada (negatif)", async () => {
    const res = await kirim(baseUrl, "/api/mahasiswa/999999", jsonReq("DELETE", undefined, adminToken));
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "NOT_FOUND");
    assertRequestIdMatch(res);
  });

  it("menolak role MAHASISWA menghapus data dengan 403 FORBIDDEN (negatif)", async () => {
    const created = await buatMahasiswa();
    const id = (created.body.data as { id: number }).id;

    const res = await kirim(baseUrl, `/api/mahasiswa/${id}`, jsonReq("DELETE", undefined, mhsToken));
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "FORBIDDEN");
    assertRequestIdMatch(res);
  });
});
