process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_SECRET =
  "test-secret-yang-sangat-panjang-minimal-32-karakter-123456";
process.env.JWT_EXPIRES_IN = "15m";
process.env.LOG_LEVEL = "error";
process.env.CORS_ORIGINS = "http://localhost:5173";
process.env.POST_BUKU_RATE_LIMIT = "100";
process.env.AUTH_RATE_LIMIT = "100";

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import * as bcrypt from "bcryptjs";
import type { PrismaClient } from "@prisma/client";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const testDbPath = fileURLToPath(new URL("../../prisma/test.db", import.meta.url));

let server: Server;
let baseUrl = "";
let prisma: PrismaClient;
let generateAccessToken: (user: {
  id: number;
  email: string;
  role: string;
}) => string;
let passwordHashUji = "";
let tokenAdmin = "";
let tokenMahasiswa = "";

interface HasilHttp {
  status: number;
  headers: Headers;
  body: unknown;
}

const sebagaiObjek = (value: unknown): Record<string, unknown> => {
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value));
  return value as Record<string, unknown>;
};

const cekRequestId = (res: HasilHttp, cekBody = true) => {
  const headerId = res.headers.get("x-request-id") ?? "";
  assert.match(headerId, /^[0-9a-f-]{36}$/);
  if (cekBody) {
    const isi = sebagaiObjek(res.body);
    assert.equal(isi.requestId, headerId);
  }
};

const kirim = async (path: string, init?: RequestInit): Promise<HasilHttp> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, headers: response.headers, body };
};

const jsonRequest = (
  method: string,
  body: unknown,
  token?: string,
): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

const buatBukuContoh = async (
  override: Partial<{
    judul: string;
    penulis: string;
    tahun: number;
    stok: number;
  }> = {},
) => {
  return await kirim(
    "/buku",
    jsonRequest(
      "POST",
      {
        judul: "Clean Code",
        penulis: "Robert Martin",
        tahun: 2008,
        stok: 5,
        ...override,
      },
      tokenAdmin,
    ),
  );
};

before(async () => {
  rmSync(testDbPath, { force: true });
  rmSync(`${testDbPath}-journal`, { force: true });

  try {
    execSync("npx prisma migrate deploy", {
      cwd: projectRoot,
      env: { ...process.env, DATABASE_URL: "file:./test.db" },
      stdio: "pipe",
    });
  } catch (error) {
    const detail = error as { stderr?: Buffer; stdout?: Buffer };
    console.error("Gagal migrate test.db:", detail.stderr?.toString() ?? detail.stdout?.toString());
    throw error;
  }

  const [{ default: app }, { prisma: prismaClient }, authService] =
    await Promise.all([
      import("../../app.js"),
      import("../../client.js"),
      import("../../src/auth/auth.service.js"),
    ]);

  prisma = prismaClient;
  generateAccessToken = authService.generateAccessToken;
  passwordHashUji = await bcrypt.hash("Password123!", 4);

  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server test tidak tersedia");
  }
  baseUrl = `http://127.0.0.1:${alamat.port}`;
});

beforeEach(async () => {
  await prisma.buku.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: "admin.test@example.com",
      passwordHash: passwordHashUji,
      role: "admin",
    },
    select: { id: true, email: true, role: true },
  });

  const mahasiswa = await prisma.user.create({
    data: {
      email: "mhs.test@example.com",
      passwordHash: passwordHashUji,
      role: "mahasiswa",
    },
    select: { id: true, email: true, role: true },
  });

  tokenAdmin = generateAccessToken(admin);
  tokenMahasiswa = generateAccessToken(mahasiswa);
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  if (prisma) {
    await prisma.$disconnect();
  }
  try {
    rmSync(testDbPath, { force: true });
    rmSync(`${testDbPath}-journal`, { force: true });
  } catch {
    // Jika file masih dikunci sementara di Windows, before() berikutnya akan membersihkannya.
  }
});

describe("GET /health dan route tidak dikenal", () => {
  it("mengembalikan 200 dengan X-Request-Id yang sama di header dan body", async () => {
    const res = await kirim("/health");
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    cekRequestId(res);
  });

  it("mengembalikan 404 NOT_FOUND untuk endpoint yang tidak terdaftar", async () => {
    const res = await kirim("/tidak-ada");
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });
});

describe("POST /auth/register dan POST /auth/login", () => {
  it("mendaftarkan pengguna baru dengan role mahasiswa tanpa membocorkan passwordHash", async () => {
    const res = await kirim(
      "/auth/register",
      jsonRequest("POST", {
        email: "baru@example.com",
        password: "Password123!",
      }),
    );
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);

    assert.equal(res.status, 201);
    assert.equal(isi.success, true);
    assert.equal(data.email, "baru@example.com");
    assert.equal(data.role, "mahasiswa");
    assert.equal("passwordHash" in data, false);
    cekRequestId(res);
  });

  it("menolak registrasi email yang sudah terdaftar dengan 409 CONFLICT", async () => {
    const res = await kirim(
      "/auth/register",
      jsonRequest("POST", {
        email: "mhs.test@example.com",
        password: "Password123!",
      }),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 409);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "CONFLICT");
    cekRequestId(res);
  });

  it("menolak registrasi dengan email/password tidak valid (400 VALIDATION_ERROR)", async () => {
    const res = await kirim(
      "/auth/register",
      jsonRequest("POST", { email: "bukan-email", password: "123" }),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details));
    cekRequestId(res);
  });

  it("mengembalikan accessToken saat login dengan kredensial benar", async () => {
    const res = await kirim(
      "/auth/login",
      jsonRequest("POST", {
        email: "admin.test@example.com",
        password: "Password123!",
      }),
    );
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);
    const user = sebagaiObjek(data.user);

    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.equal(typeof data.accessToken, "string");
    assert.equal(user.role, "admin");
    assert.equal("passwordHash" in user, false);
    cekRequestId(res);
  });

  it("menolak login dengan password salah (401 UNAUTHORIZED)", async () => {
    const res = await kirim(
      "/auth/login",
      jsonRequest("POST", {
        email: "admin.test@example.com",
        password: "PasswordSalah!",
      }),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 401);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "UNAUTHORIZED");
    cekRequestId(res);
  });
});

describe("GET /buku dan GET /buku/:id", () => {
  it("menolak akses GET /buku tanpa token JWT (401 UNAUTHORIZED)", async () => {
    const res = await kirim("/buku");
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 401);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "UNAUTHORIZED");
    cekRequestId(res);
  });

  it("menyaring daftar buku sesuai query minStok", async () => {
    await buatBukuContoh({ judul: "Buku Stok Kecil", stok: 1 });
    await buatBukuContoh({ judul: "Buku Stok Besar", stok: 5 });

    const res = await kirim("/buku?minStok=3", {
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    const isi = sebagaiObjek(res.body);
    assert.ok(Array.isArray(isi.data));

    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.equal(isi.data.length, 1);
    assert.equal(sebagaiObjek(isi.data[0]).judul, "Buku Stok Besar");
    cekRequestId(res);
  });

  it("menolak query minStok bukan bilangan (400 VALIDATION_ERROR)", async () => {
    const res = await kirim("/buku?minStok=abc", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details));
    cekRequestId(res);
  });

  it("mengembalikan detail buku yang ada berdasarkan ID", async () => {
    const dibuat = await buatBukuContoh();
    const id = sebagaiObjek(sebagaiObjek(dibuat.body).data).id as number;

    const res = await kirim(`/buku/${id}`, {
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);

    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.equal(data.id, id);
    assert.equal(data.judul, "Clean Code");
    cekRequestId(res);
  });

  it("menolak parameter ID bukan bilangan (400 VALIDATION_ERROR)", async () => {
    const res = await kirim("/buku/abc", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });

  it("mengembalikan 404 NOT_FOUND untuk ID buku yang tidak ditemukan", async () => {
    const res = await kirim("/buku/999", {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });
});

describe("POST /buku", () => {
  it("membuat buku baru dan mengembalikan 201 beserta requestId", async () => {
    const res = await buatBukuContoh({
      judul: "  Clean Code  ",
      penulis: " Robert Martin ",
    });
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);

    assert.equal(res.status, 201);
    assert.equal(isi.success, true);
    assert.equal(typeof data.id, "number");
    assert.equal(data.judul, "Clean Code");
    assert.equal(data.penulis, "Robert Martin");
    assert.equal(data.tahun, 2008);
    assert.equal(data.stok, 5);
    cekRequestId(res);
  });

  it("menerima pembuatan buku dengan stok bernilai 0 (uji regresi)", async () => {
    const res = await buatBukuContoh({ judul: "Buku Habis", stok: 0 });
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);

    assert.equal(res.status, 201);
    assert.equal(isi.success, true);
    assert.equal(data.stok, 0);
    cekRequestId(res);
  });

  it("menolak POST /buku oleh role mahasiswa (403 FORBIDDEN)", async () => {
    const res = await kirim(
      "/buku",
      jsonRequest(
        "POST",
        { judul: "Dilarang", penulis: "Anonim Tes", tahun: 2024, stok: 1 },
        tokenMahasiswa,
      ),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 403);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "FORBIDDEN");
    cekRequestId(res);
  });

  it("menolak body tidak valid dan mengembalikan daftar details (400 VALIDATION_ERROR)", async () => {
    const res = await kirim(
      "/buku",
      jsonRequest(
        "POST",
        { judul: "", penulis: "X", tahun: 999, stok: -1 },
        tokenAdmin,
      ),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details));
    assert.equal(isi.details.length, 4);
    cekRequestId(res);
  });

  it("memetakan duplikat judul+penulis Prisma P2002 menjadi 409 CONFLICT", async () => {
    await buatBukuContoh();
    const res = await buatBukuContoh();
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 409);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "CONFLICT");
    cekRequestId(res);
  });

  it("memetakan body JSON rusak menjadi 400 VALIDATION_ERROR", async () => {
    const res = await kirim("/buku", jsonRequest("POST", "{broken", tokenAdmin));
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });

  it("menolak payload melebihi 10 KB dengan 413 VALIDATION_ERROR", async () => {
    const payloadBesar = JSON.stringify({
      judul: "A".repeat(12_000),
      penulis: "Penguji",
      tahun: 2024,
    });
    const res = await kirim(
      "/buku",
      jsonRequest("POST", payloadBesar, tokenAdmin),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 413);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });
});

describe("PATCH /buku/:id dan DELETE /buku/:id", () => {
  it("memperbarui sebagian data buku (200)", async () => {
    const dibuat = await buatBukuContoh();
    const id = sebagaiObjek(sebagaiObjek(dibuat.body).data).id as number;

    const res = await kirim(
      `/buku/${id}`,
      jsonRequest("PATCH", { stok: 10 }, tokenAdmin),
    );
    const isi = sebagaiObjek(res.body);
    const data = sebagaiObjek(isi.data);

    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.equal(data.stok, 10);
    assert.equal(data.judul, "Clean Code");
    cekRequestId(res);
  });

  it("menolak PATCH /buku/:id dengan body kosong (400 VALIDATION_ERROR)", async () => {
    const dibuat = await buatBukuContoh();
    const id = sebagaiObjek(sebagaiObjek(dibuat.body).data).id as number;

    const res = await kirim(`/buku/${id}`, jsonRequest("PATCH", {}, tokenAdmin));
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });

  it("memetakan PATCH /buku/999 Prisma P2025 menjadi 404 NOT_FOUND", async () => {
    const res = await kirim(
      "/buku/999",
      jsonRequest("PATCH", { stok: 10 }, tokenAdmin),
    );
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });

  it("menghapus buku yang ada (204 dengan header X-Request-Id)", async () => {
    const dibuat = await buatBukuContoh();
    const id = sebagaiObjek(sebagaiObjek(dibuat.body).data).id as number;

    const resHapus = await kirim(`/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(resHapus.status, 204);
    cekRequestId(resHapus, false);

    const resCek = await kirim(`/buku/${id}`, {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(resCek.status, 404);
  });

  it("menolak DELETE /buku/:id oleh role mahasiswa (403 FORBIDDEN)", async () => {
    const res = await kirim("/buku/999", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 403);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "FORBIDDEN");
    cekRequestId(res);
  });

  it("memetakan DELETE /buku/999 Prisma P2025 menjadi 404 NOT_FOUND", async () => {
    const res = await kirim("/buku/999", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    const isi = sebagaiObjek(res.body);

    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });
});
