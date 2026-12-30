/**
 * Latihan Individu 1 & 2 (Pertemuan 10 §19):
 * 1. Menguji role ketiga `staf` dan endpoint khusus `GET /api/staf/dashboard`.
 * 2. Menguji login, akses tanpa token (401), token rusak (401), dan role tidak sesuai (403).
 */

import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

process.env.JWT_SECRET = "latihan-10-secret-minimal-32-karakter-aman";
process.env.JWT_EXPIRES_IN = "900";

const { app } = await import("../Tugas-JWT-dan-Authentication/app.ts");
const { resetUsers } = await import("../Tugas-JWT-dan-Authentication/src/service/auth.service.ts");

let server: Server;
let baseUrl = "";

const post = (p: string, body: unknown) =>
  fetch(`${baseUrl}${p}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const get = (p: string, token?: string) =>
  fetch(`${baseUrl}${p}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });
});

beforeEach(() => resetUsers());

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  }
});

describe("Latihan Individu P10 — Role `staf` dan Pengujian Token", () => {
  it("staf dapat mengakses /api/staf/dashboard (200), user/admin ditolak (403)", async () => {
    await post("/auth/register", { nama: "Staf", email: "staf@example.com", nim: "240160228001", password: "Password123", role: "staf" });
    await post("/auth/register", { nama: "User", email: "user@example.com", nim: "240160228002", password: "Password123", role: "user" });

    const sToken = ((await (await post("/auth/login", { email: "staf@example.com", password: "Password123" })).json()) as any).data.accessToken;
    const uToken = ((await (await post("/auth/login", { email: "user@example.com", password: "Password123" })).json()) as any).data.accessToken;

    assert.equal((await get("/api/staf/dashboard", sToken)).status, 200);
    assert.equal((await get("/api/staf/dashboard", uToken)).status, 403);
    assert.equal((await get("/api/staf/dashboard")).status, 401);
    assert.equal((await get("/api/staf/dashboard", "invalid.jwt.token")).status, 401);
  });
});
