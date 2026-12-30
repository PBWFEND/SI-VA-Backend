/**
 * Test Suite Tugas P10 — JWT & Authorization (user, staf, admin).
 */

import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";

process.env.JWT_SECRET = "test-secret-key-pertemuan-10-minimal-32-chars";
process.env.JWT_EXPIRES_IN = "900";

const { app } = await import("../app.ts");
const { resetUsers } = await import("../src/service/auth.service.ts");
const { buatAccessToken } = await import("../src/service/token.service.ts");

let server: Server;
let baseUrl = "";

const post = (p: string, body: unknown) =>
  fetch(`${baseUrl}${p}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const getWithToken = (p: string, token?: string) =>
  fetch(`${baseUrl}${p}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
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

beforeEach(() => resetUsers());

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  }
});

describe("Pertemuan 10 — JWT & Authorization", () => {
  it("login menerbitkan accessToken Bearer tanpa password/passwordHash", async () => {
    await post("/auth/register", { nama: "Faishal", email: "user@example.com", nim: "240160221013", password: "Password123", role: "user" });
    const res = await post("/auth/login", { email: "user@example.com", password: "Password123" });
    const body = (await res.json()) as Record<string, any>;
    const raw = JSON.stringify(body);
    assert.equal(res.status, 200);
    assert.equal(body.data.tokenType, "Bearer");
    assert.equal(body.data.accessToken.split(".").length, 3);
    assert.ok(!raw.includes("passwordHash"));
    assert.ok(!raw.includes("Password123"));
  });

  it("menolak akses tanpa token (401) dan token rusak (401)", async () => {
    const rNoToken = await getWithToken("/api/profile");
    const rBroken = await getWithToken("/api/profile", "token.rusak.palsu");
    assert.equal(rNoToken.status, 401);
    assert.equal(rBroken.status, 401);
  });

  it("menolak token kedaluwarsa (401 TOKEN_EXPIRED)", async () => {
    const expired = buatAccessToken({ sub: "1", email: "exp@example.com", nim: "240160221013", role: "user" }, -5);
    const res = await getWithToken("/api/profile", expired);
    const body = (await res.json()) as Record<string, any>;
    assert.equal(res.status, 401);
    assert.equal(body.code, "TOKEN_EXPIRED");
  });

  it("membatasi akses berdasarkan role: admin, staf, user (200 / 403)", async () => {
    await post("/auth/register", { nama: "User", email: "u@example.com", nim: "240160220001", password: "Password123", role: "user" });
    await post("/auth/register", { nama: "Staf", email: "s@example.com", nim: "240160220002", password: "Password123", role: "staf" });
    await post("/auth/register", { nama: "Admin", email: "a@example.com", nim: "240160220003", password: "Password123", role: "admin" });

    const uToken = ((await (await post("/auth/login", { email: "u@example.com", password: "Password123" })).json()) as any).data.accessToken;
    const sToken = ((await (await post("/auth/login", { email: "s@example.com", password: "Password123" })).json()) as any).data.accessToken;
    const aToken = ((await (await post("/auth/login", { email: "a@example.com", password: "Password123" })).json()) as any).data.accessToken;

    assert.equal((await getWithToken("/api/profile", uToken)).status, 200);
    assert.equal((await getWithToken("/api/admin/panel", uToken)).status, 403);
    assert.equal((await getWithToken("/api/staf/dashboard", uToken)).status, 403);
    assert.equal((await getWithToken("/api/staf/dashboard", sToken)).status, 200);
    assert.equal((await getWithToken("/api/admin/panel", sToken)).status, 403);
    assert.equal((await getWithToken("/api/admin/panel", aToken)).status, 200);
    assert.equal((await getWithToken("/api/staf/dashboard", aToken)).status, 403);
  });
});
