process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test-docs.db";
process.env.JWT_SECRET = "test-docs-secret-yang-sangat-panjang-minimal-32-karakter-777";
process.env.LOG_LEVEL = "error";

import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";

let server: Server;
let baseUrl = "";

before(async () => {
  const { default: app } = await import("../../app.js");
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

describe("Endpoint dokumentasi API", () => {
  it("GET /openapi.json mengembalikan OpenAPI 3.1 dengan Cache-Control no-store", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const json = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(json.openapi, "3.1.0");
    assert.ok("/ready" in json.paths);
  });

  it("GET /docs mengembalikan halaman HTML daftar endpoint", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /text\/html/);
    const html = await res.text();
    assert.match(html, /REST API Manajemen Buku/);
    assert.match(html, /\/ready/);
  });
});
