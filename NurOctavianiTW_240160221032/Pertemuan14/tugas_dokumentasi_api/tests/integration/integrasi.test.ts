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
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

let server: Server;
let baseUrl: string;

describe("Integration Test — Endpoint Dokumentasi & Kesesuaian Kontrak OpenAPI", () => {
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

  it("GET /openapi.json mengembalikan dokumen OpenAPI 3.1.0 dengan Cache-Control: no-store", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const json = sebagaiObjek(await res.json());
    assert.equal(json.openapi, "3.1.0");
  });

  it("GET /docs mengembalikan halaman HTML yang memuat judul API dan endpoint", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const html = await res.text();
    assert.ok(html.includes("REST API Sistem Informasi Perpustakaan"));
    assert.ok(html.includes("/auth/login"));
    assert.ok(html.includes("/buku/{id}"));
  });

  it("response nyata POST /auth/register, POST /auth/login, POST /buku (dengan penerbit opsional), GET /buku, dan 404 sesuai skema OpenAPI", async () => {
    const kamus = dokumenOpenAPI.components.schemas;

    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nim: "240160221002",
        nama: "Petugas Uji",
        email: "petugas@perpus.test",
        password: "password-kuat-123",
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsRegister" }, regBody, kamus), true);

    await prisma.pengguna.update({
      where: { email: "petugas@perpus.test" },
      data: { role: "petugas" },
    });

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "petugas@perpus.test", password: "password-kuat-123" }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsLogin" }, loginBody, kamus), true);
    const token = loginBody.data.token as string;

    const postBuku = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        judul: "Clean Architecture",
        penulis: "Robert C. Martin",
        penerbit: "Pearson",
        tahun: 2017,
        stok: 4,
      }),
    });
    assert.equal(postBuku.status, 201);
    const postBukuBody = await postBuku.json();
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsBuku" }, postBukuBody, kamus), true);

    const listBuku = await fetch(`${baseUrl}/buku`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listBuku.status, 200);
    const listBukuBody = await listBuku.json();
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsDaftarBuku" }, listBukuBody, kamus),
      true
    );

    const notFound = await fetch(`${baseUrl}/buku/999999`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(notFound.status, 404);
    const notFoundBody = await notFound.json();
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, notFoundBody, kamus), true);
  });
});
