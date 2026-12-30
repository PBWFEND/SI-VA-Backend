import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app, resetStore } from "../../app.ts";

let server: Server;
let baseUrl = "";

const post = (p: string, body: unknown) =>
  fetch(`${baseUrl}${p}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });
});

beforeEach(() => resetStore());

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("Integration Test — Endpoint Utama Buku (P13)", () => {
  it("POST /api/buku: sukses (201), validasi gagal (400), dan duplikat (409 code CONFLICT)", async () => {
    const r1 = await post("/api/buku", { judul: "Backend Modern", penulis: "Faishal", stok: 5 });
    assert.equal(r1.status, 201);

    const rBad = await post("/api/buku", { judul: "A".repeat(101), penulis: "F", stok: -1 });
    const bBad = (await rBad.json()) as any;
    assert.equal(rBad.status, 400);
    assert.equal(bBad.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(bBad.details));
    assert.equal(bBad.requestId, rBad.headers.get("x-request-id"));

    const rDup = await post("/api/buku", { judul: "backend modern", penulis: "Lain", stok: 2 });
    const bDup = (await rDup.json()) as any;
    assert.equal(rDup.status, 409);
    assert.equal(bDup.code, "CONFLICT");
  });

  it("GET /api/buku: filter judul case-insensitive (Latihan §19.2)", async () => {
    await post("/api/buku", { judul: "Belajar Prisma ORM", penulis: "Faishal", stok: 3 });
    await post("/api/buku", { judul: "NodeJS Dasar", penulis: "Faishal", stok: 2 });
    const res = await fetch(`${baseUrl}/api/buku?judul=prisma`);
    const body = (await res.json()) as any;
    assert.equal(res.status, 200);
    assert.equal(body.total, 1);
    assert.equal(body.data[0].judul, "Belajar Prisma ORM");
  });

  it("GET /api/buku/:id: sukses (200), ID invalid (400), tidak ditemukan (404)", async () => {
    const created = ((await (await post("/api/buku", { judul: "Express 5", penulis: "Faishal", stok: 1 })).json()) as any).data;
    assert.equal((await fetch(`${baseUrl}/api/buku/${created.id}`)).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/buku/abc`)).status, 400);
    const r404 = await fetch(`${baseUrl}/api/buku/999`);
    assert.equal(r404.status, 404);
    assert.equal(((await r404.json()) as any).code, "NOT_FOUND");
  });

  it("DELETE /api/buku/:id: sukses (204) dan tidak ditemukan (404) (Latihan §19.1)", async () => {
    const created = ((await (await post("/api/buku", { judul: "Hapus Saya", penulis: "Faishal", stok: 1 })).json()) as any).data;
    assert.equal((await fetch(`${baseUrl}/api/buku/${created.id}`, { method: "DELETE" })).status, 204);
    assert.equal((await fetch(`${baseUrl}/api/buku/${created.id}`, { method: "DELETE" })).status, 404);
  });
});
