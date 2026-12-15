import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../../app.ts";
import { prisma } from "../../db.ts";
import type { DokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { hashPassword } from "../../src/service/auth.service.ts";

let server: Server;
let baseUrl = "";
let stafToken = "";

async function kirim(path: string, init: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, init);
  const text = await res.text();
  return {
    status: res.status,
    headers: res.headers,
    text,
    body: (() => {
      try {
        return text ? (JSON.parse(text) as Record<string, unknown>) : null;
      } catch {
        return null;
      }
    })(),
  };
}

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Port gagal dibuka");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();

  const passwordHash = await hashPassword("rahasia12345");
  await prisma.pengguna.create({
    data: {
      nim: "240160220001",
      nama: "Staf Perpus",
      email: "staf@perpus.test",
      passwordHash,
      role: "staf",
    },
  });

  const login = await kirim("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "staf@perpus.test", password: "rahasia12345" }),
  });
  stafToken = (login.body?.data as { token: string }).token;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await prisma.$disconnect();
});

describe("Integration Test — Penyajian Dokumentasi & Contract Testing", () => {
  it("menyajikan /openapi.json dengan Cache-Control: no-store dan /docs HTML aman", async () => {
    const specRes = await kirim("/openapi.json");
    assert.equal(specRes.status, 200);
    assert.equal(specRes.headers.get("cache-control"), "no-store");
    const doc = specRes.body as unknown as DokumenOpenAPI;
    assert.equal(doc.openapi, "3.1.0");

    const docsRes = await kirim("/docs");
    assert.equal(docsRes.status, 200);
    assert.match(docsRes.headers.get("content-type") ?? "", /text\/html/);
    assert.ok(docsRes.text.includes("/api/buku"));
  });

  it("response nyata POST, GET, dan error 404 sesuai dengan skema pada /openapi.json", async () => {
    const specRes = await kirim("/openapi.json");
    const doc = specRes.body as unknown as DokumenOpenAPI;
    const schemas = doc.components.schemas;

    const health = await kirim("/api/health");
    assert.equal(health.status, 200);
    assert.equal(
      cocokSkema(
        doc.paths["/api/health"].get.responses["200"].content!["application/json"].schema,
        health.body,
        schemas
      ),
      true
    );

    const created = await kirim("/api/buku", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${stafToken}`,
      },
      body: JSON.stringify({
        judul: "Pragmatic Programmer",
        penulis: "Andrew Hunt",
        penerbit: "Addison-Wesley",
        tahun: 2019,
        stok: 4,
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(
      cocokSkema(
        doc.paths["/api/buku"].post.responses["201"].content!["application/json"].schema,
        created.body,
        schemas
      ),
      true
    );

    const daftar = await kirim("/api/buku");
    assert.equal(daftar.status, 200);
    assert.equal(
      cocokSkema(
        doc.paths["/api/buku"].get.responses["200"].content!["application/json"].schema,
        daftar.body,
        schemas
      ),
      true
    );

    const err404 = await kirim("/api/buku/999999");
    assert.equal(err404.status, 404);
    assert.equal(
      cocokSkema(
        doc.paths["/api/buku/{id}"].get.responses["404"].content!["application/json"].schema,
        err404.body,
        schemas
      ),
      true
    );
  });
});
