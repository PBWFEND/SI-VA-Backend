import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.JWT_SECRET = "sarah-azkiya-p15-test-jwt-secret-minimal-32-chars";

const { createApp } = await import("../../app.ts");
const { prisma } = await import("../../db.ts");

let serverOk: Server;
let urlOk = "";
let serverDown: Server;
let urlDown = "";

before(async () => {
  const appOk = createApp();
  serverOk = appOk.listen(0, "127.0.0.1");
  await once(serverOk, "listening");
  const a1 = serverOk.address();
  if (!a1 || typeof a1 === "string") throw new Error("Port gagal dibuka");
  urlOk = `http://127.0.0.1:${a1.port}`;

  // Simulasi database tidak siap -> /health tetap 200, /ready mengembalikan 503
  const appDown = createApp(async () => false);
  serverDown = appDown.listen(0, "127.0.0.1");
  await once(serverDown, "listening");
  const a2 = serverDown.address();
  if (!a2 || typeof a2 === "string") throw new Error("Port gagal dibuka");
  urlDown = `http://127.0.0.1:${a2.port}`;
});

after(async () => {
  await new Promise<void>((r) => serverOk.close(() => r()));
  await new Promise<void>((r) => serverDown.close(() => r()));
  await prisma.$disconnect();
});

describe("Integration Test — Health, Readiness, dan Deployment", () => {
  it("GET /health mengembalikan 200 bahkan saat dependency database terputus", async () => {
    const resOk = await fetch(`${urlOk}/health`);
    assert.equal(resOk.status, 200);

    const resDown = await fetch(`${urlDown}/health`);
    assert.equal(resDown.status, 200);
  });

  it("GET /ready mengembalikan 200 saat DB terhubung dan 503 saat DB terputus", async () => {
    const resReady = await fetch(`${urlOk}/ready`);
    const bodyReady = (await resReady.json()) as {
      success: boolean;
      data: { status: string };
    };
    assert.equal(resReady.status, 200);
    assert.equal(bodyReady.success, true);
    assert.equal(bodyReady.data.status, "siap");

    const resNotReady = await fetch(`${urlDown}/ready`);
    const bodyNotReady = (await resNotReady.json()) as {
      success: boolean;
      data: { status: string };
    };
    assert.equal(resNotReady.status, 503);
    assert.equal(bodyNotReady.success, false);
    assert.equal(bodyNotReady.data.status, "belum_siap");
  });

  it("GET /api/buku mengembalikan 200 dan endpoint asing mengembalikan 404 dengan requestId", async () => {
    const books = await fetch(`${urlOk}/api/buku`);
    assert.equal(books.status, 200);

    const missing = await fetch(`${urlOk}/tidak-ada`);
    const bodyMissing = (await missing.json()) as { code: string; requestId: string };
    assert.equal(missing.status, 404);
    assert.equal(bodyMissing.code, "NOT_FOUND");
    assert.equal(bodyMissing.requestId, missing.headers.get("x-request-id"));
  });
});
