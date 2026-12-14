import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import { buatTokenUji, hentikanApp, jsonRequest, kirim, mulaiApp, sebagaiObjek } from "../helpers.ts";

let server: Server;
let baseUrl: string;
let tokenMahasiswa: string;
let tokenDosen: string;

before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
  tokenMahasiswa = buatTokenUji(10, "mahasiswa");
  tokenDosen = buatTokenUji(1, "dosen");
});

after(async () => {
  await hentikanApp(server);
});

describe("Endpoint kesehatan dan kontrak requestId", () => {
  it("GET /health mengembalikan 200 beserta header X-Request-Id UUID", async () => {
    const res = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.match(res.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
  });

  it("GET /tidak-ada mengembalikan 404 NOT_FOUND dan requestId sama dengan header", async () => {
    const res = await kirim(baseUrl, "/tidak-ada");
    const isi = sebagaiObjek(res.body);
    const headerId = res.headers.get("x-request-id") ?? "";
    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    assert.equal(isi.requestId, headerId);
  });
});

describe("Endpoint /auth — kontrak validasi negatif dan parser JSON", () => {
  it("POST /auth/register menolak payload tidak valid dan role publik dengan 400 + details", async () => {
    const res = await kirim(
      baseUrl,
      "/auth/register",
      jsonRequest("POST", { nama: "", email: "salah", password: "123", role: "dosen" }),
    );
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details) && isi.details.length >= 3);
  });

  it("POST /auth/login menolak JSON rusak dengan 400 VALIDATION_ERROR", async () => {
    const res = await kirim(baseUrl, "/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{broken",
    });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });
});

describe("Endpoint /protected — otentikasi JWT dan otorisasi RBAC", () => {
  it("GET /protected/me menolak request tanpa token (401 UNAUTHORIZED)", async () => {
    const res = await kirim(baseUrl, "/protected/me");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 401);
    assert.equal(isi.code, "UNAUTHORIZED");
    assert.equal(isi.requestId, res.headers.get("x-request-id"));
  });

  it("GET /protected/pengguna menolak role mahasiswa (403 FORBIDDEN)", async () => {
    const res = await kirim(baseUrl, "/protected/pengguna", jsonRequest("GET", undefined, tokenMahasiswa));
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 403);
    assert.equal(isi.code, "FORBIDDEN");
  });
});

describe("Endpoint /buku dan /anggota — guard validasi & RBAC", () => {
  it("GET /buku?minStok=abc menolak query tidak valid (400 VALIDATION_ERROR)", async () => {
    const res = await kirim(baseUrl, "/buku?minStok=abc");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });

  it("GET /buku/abc menolak parameter id non-numerik (400 VALIDATION_ERROR)", async () => {
    const res = await kirim(baseUrl, "/buku/abc");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
  });

  it("POST /buku menolak role mahasiswa (403) dan menolak body kosong dari dosen (400 + details)", async () => {
    const resForbidden = await kirim(
      baseUrl,
      "/buku",
      jsonRequest(
        "POST",
        { isbn: "9780132350884", judul: "Clean Code", penulis: "Robert", tahun: 2008, stok: 2 },
        tokenMahasiswa,
      ),
    );
    assert.equal(resForbidden.status, 403);
    assert.equal(sebagaiObjek(resForbidden.body).code, "FORBIDDEN");

    const resBad = await kirim(baseUrl, "/buku", jsonRequest("POST", {}, tokenDosen));
    const isiBad = sebagaiObjek(resBad.body);
    assert.equal(resBad.status, 400);
    assert.equal(isiBad.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isiBad.details) && isiBad.details.length >= 2);
  });

  it("POST /anggota menolak tanpa token (401), role mahasiswa (403), dan field asing (400)", async () => {
    const r401 = await kirim(baseUrl, "/anggota", jsonRequest("POST", {}));
    assert.equal(r401.status, 401);

    const r403 = await kirim(
      baseUrl,
      "/anggota",
      jsonRequest("POST", { nama: "Alya", nim: "240160221003", jurusan: "SI" }, tokenMahasiswa),
    );
    assert.equal(r403.status, 403);

    const r400 = await kirim(
      baseUrl,
      "/anggota",
      jsonRequest("POST", { nama: "Alya", nim: "240160221003", jurusan: "SI", role: "admin" }, tokenDosen),
    );
    assert.equal(r400.status, 400);
    assert.equal(sebagaiObjek(r400.body).code, "VALIDATION_ERROR");
  });
});
