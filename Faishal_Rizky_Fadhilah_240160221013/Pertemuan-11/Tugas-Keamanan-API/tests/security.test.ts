import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_POST_BUKU_MAX = "3";

const { app, resetSecurityState } = await import("../app.ts");

let server: Server;
let baseUrl = "";

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });
});

beforeEach(() => resetSecurityState());

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("Pertemuan 11 — Keamanan API", () => {
  it("mengirim security headers lengkap dan menyembunyikan x-powered-by", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
    assert.ok(res.headers.get("content-security-policy"));
  });

  it("CORS selektif: mengirim header untuk origin terdaftar, menolak untuk origin tidak terdaftar", async () => {
    const rOk = await fetch(`${baseUrl}/health`, { headers: { Origin: "http://localhost:5173" } });
    const rBad = await fetch(`${baseUrl}/health`, { headers: { Origin: "https://evil.example.com" } });
    assert.equal(rOk.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(rBad.headers.get("access-control-allow-origin"), null);
  });

  it("menolak judul terlalu pendek (< 3 karakter) dengan 400", async () => {
    const res = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "AI", penulis: "Faishal", stok: 2 }),
    });
    assert.equal(res.status, 400);
  });

  it("rate limit ketat POST /api/buku mengembalikan 429 pada request ke-4", async () => {
    const payload = { judul: "Pemrograman Web", penulis: "Faishal", stok: 5 };
    for (let i = 0; i < 3; i++) {
      const r = await fetch(`${baseUrl}/api/buku`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      assert.equal(r.status, 201);
    }
    const r4 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    assert.equal(r4.status, 429);
  });

  it("menolak payload body melebihi 10kb dengan 413", async () => {
    const res = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "A".repeat(12_000), penulis: "Faishal", stok: 1 }),
    });
    assert.equal(res.status, 413);
  });
});
