import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

// Configure strict isolated rate limit BEFORE importing app
process.env["NODE_ENV"] = "test";
process.env["JWT_SECRET"] = "rate-limit-test-secret-minimal-32-bytes-panjang-2026";
process.env["LOG_LEVEL"] = "silent";
process.env["CORS_ORIGIN"] = "http://localhost:3000";
process.env["RATE_LIMIT_WINDOW_MS"] = "60000";
process.env["RATE_LIMIT_MAX"] = "3";
process.env["AUTH_RATE_LIMIT_MAX"] = "3";

const { createApp } = await import("../../src/app.ts");
const { prisma } = await import("../../src/config/prisma.ts");

let server: Server;
let baseUrl = "";

before(async () => {
  const app = createApp();
  server = await new Promise<Server>((resolve, reject) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
    s.once("error", reject);
  });
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await prisma.$disconnect();
});

test("Rate limiter mengembalikan HTTP 429 saat batas permintaan terlampaui", async () => {
  for (let i = 1; i <= 3; i += 1) {
    const res = await fetch(`${baseUrl}/api/users`);
    assert.equal(res.status, 401, `Permintaan ke-${i} seharusnya belum kena rate limit`);
  }

  const limited = await fetch(`${baseUrl}/api/users`, {
    headers: { "x-request-id": "uas-rate-limit-429" },
  });
  const body = (await limited.json()) as Record<string, unknown>;

  assert.equal(limited.status, 429);
  assert.equal(body["success"], false);
  assert.equal(body["code"], "TOO_MANY_REQUESTS");
  assert.equal(body["requestId"], "uas-rate-limit-429");
  assert.equal(limited.headers.get("x-request-id"), "uas-rate-limit-429");
});
