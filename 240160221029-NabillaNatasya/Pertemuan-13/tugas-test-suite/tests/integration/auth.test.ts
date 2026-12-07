import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  bersihkanDatabase,
  mulaiServerUji,
  tutupDatabaseUji,
  type ServerUji,
} from "../helpers.ts";

describe("Integration Test Endpoint Auth & Protected", () => {
  let srv: ServerUji;

  before(async () => {
    srv = await mulaiServerUji();
  });

  beforeEach(async () => {
    await bersihkanDatabase();
  });

  after(async () => {
    await srv.tutup();
    await tutupDatabaseUji();
  });

  it("POST /auth/register berhasil membuat akun baru (201) tanpa mengembalikan passwordHash", async () => {
    const res = await srv.kirim("POST", "/auth/register", {
      nama: "Nabilla Natasya Putri",
      nim: "240160221029",
      email: "nabilla@example.com",
      password: "PasswordKuat123",
    });

    assert.equal(res.status, 201);
    assert.equal(res.json?.["success"], true);
    const data = res.json?.["data"] as Record<string, unknown>;
    assert.equal(data["email"], "nabilla@example.com");
    assert.equal(data["role"], "mahasiswa");
    assert.equal(data["passwordHash"], undefined);
  });

  it("POST /auth/register menolak email duplikat (409 CONFLICT) dan payload dengan field role (400 VALIDATION_ERROR)", async () => {
    await srv.kirim("POST", "/auth/register", {
      nama: "Nabilla Natasya",
      nim: "240160221029",
      email: "nabilla@example.com",
      password: "PasswordKuat123",
    });

    const dup = await srv.kirim("POST", "/auth/register", {
      nama: "Orang Lain",
      nim: "240160221099",
      email: "nabilla@example.com",
      password: "PasswordKuat123",
    });
    assert.equal(dup.status, 409);
    assert.equal(dup.json?.["code"], "CONFLICT");
    assert.ok(dup.json?.["requestId"]);

    const injectRole = await srv.kirim("POST", "/auth/register", {
      nama: "Hacker",
      email: "hacker@example.com",
      password: "PasswordKuat123",
      role: "admin",
    });
    assert.equal(injectRole.status, 400);
    assert.equal(injectRole.json?.["code"], "VALIDATION_ERROR");
    assert.ok(Array.isArray(injectRole.json?.["details"]));
  });

  it("POST /auth/login mengembalikan token JWT (200) dan menolak password salah (401 UNAUTHORIZED)", async () => {
    await srv.kirim("POST", "/auth/register", {
      nama: "Nabilla Natasya",
      nim: "240160221029",
      email: "nabilla@example.com",
      password: "PasswordKuat123",
    });

    const gagal = await srv.kirim("POST", "/auth/login", {
      email: "nabilla@example.com",
      password: "PasswordSalah999",
    });
    assert.equal(gagal.status, 401);
    assert.equal(gagal.json?.["code"], "UNAUTHORIZED");

    const ok = await srv.kirim("POST", "/auth/login", {
      email: "nabilla@example.com",
      password: "PasswordKuat123",
    });
    assert.equal(ok.status, 200);
    const data = ok.json?.["data"] as Record<string, unknown>;
    assert.equal(typeof data["token"], "string");
  });

  it("GET /protected/me & /protected/pengguna menegakkan auth (401) dan RBAC (403)", async () => {
    const tanpaToken = await srv.kirim("GET", "/protected/me");
    assert.equal(tanpaToken.status, 401);
    assert.equal(tanpaToken.json?.["code"], "UNAUTHORIZED");

    await srv.kirim("POST", "/auth/register", {
      nama: "Della Kartika",
      nim: "240160221008",
      email: "della@example.com",
      password: "PasswordKuat123",
    });
    const login = await srv.kirim("POST", "/auth/login", {
      email: "della@example.com",
      password: "PasswordKuat123",
    });
    const token = (login.json?.["data"] as Record<string, unknown>)["token"] as string;

    const me = await srv.kirim("GET", "/protected/me", undefined, {
      authorization: `Bearer ${token}`,
    });
    assert.equal(me.status, 200);

    const forbid = await srv.kirim("GET", "/protected/pengguna", undefined, {
      authorization: `Bearer ${token}`,
    });
    assert.equal(forbid.status, 403);
    assert.equal(forbid.json?.["code"], "FORBIDDEN");
  });
});
