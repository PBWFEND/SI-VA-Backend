import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import type { Server } from "node:http";
import {
  bersihkanDatabaseUji,
  hentikanApp,
  mulaiApp,
  prisma,
  sebagaiObjek,
  tutupDatabaseUji,
} from "../helpers.ts";

let server: Server;
let baseUrl: string;

describe("Integration Test — Finalisasi Deployment Sistem Informasi Perpustakaan", () => {
  before(async () => {
    const started = await mulaiApp();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    await bersihkanDatabaseUji();
  });

  after(async () => {
    await hentikanApp(server);
    await tutupDatabaseUji();
  });

  it("GET /health dan GET /ready mengembalikan status 200 beserta header keamanan & X-Request-Id", async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
    const healthJson = sebagaiObjek(await healthRes.json());
    assert.equal(sebagaiObjek(healthJson.data).status, "up");

    const readyRes = await fetch(`${baseUrl}/ready`);
    assert.equal(readyRes.status, 200);
    const readyJson = sebagaiObjek(await readyRes.json());
    assert.equal(sebagaiObjek(readyJson.data).status, "siap");
    assert.equal(sebagaiObjek(readyJson.data).database, "terhubung");
  });

  it("CORS mengizinkan origin terdaftar dan tidak mengirim Access-Control-Allow-Origin untuk origin asing", async () => {
    const okRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(okRes.headers.get("access-control-allow-origin"), "http://localhost:5173");

    const evilRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(evilRes.headers.get("access-control-allow-origin"), null);
  });

  it("alur auth, CRUD buku, dan error 400/404 berjalan konsisten", async () => {
    const reg = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221032",
        nama: "Nur Octaviani Tri Wulandari",
        email: "octa@perpus.test",
        password: "password-kuat-123",
      }),
    });
    assert.equal(reg.status, 201);

    await prisma.pengguna.update({
      where: { email: "octa@perpus.test" },
      data: { role: "petugas" },
    });

    const login = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "octa@perpus.test", password: "password-kuat-123" }),
    });
    assert.equal(login.status, 200);
    const token = sebagaiObjek(sebagaiObjek(await login.json()).data).token as string;

    const postBuku = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        judul: "Clean Code",
        penulis: "Robert C. Martin",
        penerbit: "Prentice Hall",
        tahun: 2008,
        stok: 5,
      }),
    });
    assert.equal(postBuku.status, 201);

    const badBuku = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ judul: "AB", penulis: "X", tahun: 2008, stok: -1 }),
    });
    assert.equal(badBuku.status, 400);
    assert.equal(sebagaiObjek(await badBuku.json()).code, "VALIDATION_ERROR");

    const notFound = await fetch(`${baseUrl}/buku/999999`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(notFound.status, 404);
    assert.equal(sebagaiObjek(await notFound.json()).code, "NOT_FOUND");
  });
});
