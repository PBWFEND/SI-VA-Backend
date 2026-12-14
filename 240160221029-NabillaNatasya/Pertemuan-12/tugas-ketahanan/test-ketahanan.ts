import "dotenv/config";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import http from "node:http";
import { createApp } from "./app.ts";
import { prisma } from "./src/config/client.ts";
import { konfigurasi, muatKonfigurasi } from "./src/config/env.ts";
import { buatLogger } from "./src/logger/logger.ts";
import { buatToken } from "./src/service/token.service.ts";

interface HttpHasil {
  status: number;
  headers: http.IncomingHttpHeaders;
  bodyText: string;
  json: Record<string, unknown> | null;
}

const kirimRequest = (
  socketPath: string,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: unknown
): Promise<HttpHasil> =>
  new Promise((resolve, reject) => {
    const payload =
      body === undefined
        ? undefined
        : typeof body === "string"
        ? body
        : JSON.stringify(body);

    const req = http.request(
      {
        socketPath,
        path,
        method,
        headers: {
          ...(payload !== undefined ? { "content-type": "application/json", "content-length": Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const bodyText = Buffer.concat(chunks).toString("utf8");
          let json: Record<string, unknown> | null = null;
          if (bodyText.trim().length > 0) {
            try {
              json = JSON.parse(bodyText) as Record<string, unknown>;
            } catch {
              json = null;
            }
          }
          resolve({ status: res.statusCode ?? 0, headers: res.headers, bodyText, json });
        });
      }
    );
    req.on("error", reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });

let passed = 0;
let failed = 0;

const jalankanUji = async (nama: string, fn: () => Promise<void> | void) => {
  try {
    await fn();
    passed++;
    console.log(`PASS | ${nama}`);
  } catch (err) {
    failed++;
    console.error(`FAIL | ${nama}:`, err instanceof Error ? err.message : err);
  }
};

const run = async () => {
  // 1. Uji konfigurasi fail-fast & immutability
  await jalankanUji("Konfigurasi global dibekukan (Object.freeze)", () => {
    assert.equal(Object.isFrozen(konfigurasi), true);
    assert.equal(typeof konfigurasi.port, "number");
  });

  await jalankanUji("muatKonfigurasi menolak PORT=abc dan JWT_SECRET pendek", () => {
    assert.throws(
      () =>
        muatKonfigurasi({
          PORT: "abc",
          DATABASE_URL: "file:./prisma/dev.db",
          JWT_SECRET: "a".repeat(32),
        }),
      /PORT/
    );

    assert.throws(
      () =>
        muatKonfigurasi({
          PORT: "3012",
          DATABASE_URL: "file:./prisma/dev.db",
          JWT_SECRET: "terlalu-pendek",
        }),
      /JWT_SECRET/
    );

    assert.throws(
      () =>
        muatKonfigurasi({
          PORT: "3012",
          DATABASE_URL: "",
          JWT_SECRET: "a".repeat(32),
        }),
      /DATABASE_URL/
    );
  });

  await jalankanUji("Proses startup gagal cepat saat env PORT=abc via subprocess", () => {
    const res = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "-e", "import('./src/config/env.ts')"],
      {
        env: {
          ...process.env,
          PORT: "abc",
        },
        encoding: "utf8",
      }
    );
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /PORT/);
  });

  // 2. Uji Structured Logger & Redaksi
  await jalankanUji("Logger JSON memfilter level warn vs debug dan meredaksi field sensitif", () => {
    const outWarn: string[] = [];
    const errWarn: string[] = [];
    const logWarn = buatLogger("warn", {
      stdout: (s) => outWarn.push(s),
      stderr: (s) => errWarn.push(s),
    });

    logWarn.debug("pesan debug", { password: "rahasia" });
    logWarn.info("pesan info", { token: "jwt-rahasia" });
    logWarn.warn("peringatan auth", {
      email: "nabilla@example.com",
      password: "PasswordKuat123",
      nested: { token: "abc.def.ghi" },
    });

    assert.equal(outWarn.length, 0);
    assert.equal(errWarn.length, 1);

    const parsed = JSON.parse(errWarn[0]!) as Record<string, unknown>;
    assert.equal(parsed["tingkat"], "warn");
    assert.equal(parsed["pesan"], "peringatan auth");
    assert.equal(parsed["password"], "[REDACTED]");
    assert.equal((parsed["nested"] as Record<string, unknown>)["token"], "[REDACTED]");
    assert.equal(parsed["email"], "nabilla@example.com");
  });

  // Bersihkan database sebelum uji integrasi HTTP
  await prisma.absensi.deleteMany();
  await prisma.pengguna.deleteMany();

  const pipePath = `\\\\.\\pipe\\p12-ketahanan-${process.pid}-${Date.now()}`;
  const app = createApp({
    enableRateLimit: false,
    extraRoutes: (exp) => {
      exp.get("/uji-error-internal", () => {
        throw new Error("Kredensial rahasia internal DB bocor jika tampil");
      });
    },
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(pipePath, resolve));

  try {
    await jalankanUji("GET /api/health mengembalikan 200 dan header X-Request-Id", async () => {
      const res = await kirimRequest(pipePath, "GET", "/api/health");
      assert.equal(res.status, 200);
      assert.ok(res.headers["x-request-id"]);
      assert.equal(res.json?.["success"], true);
    });

    await jalankanUji("Endpoint tidak dikenal mengembalikan 404 NOT_FOUND + requestId", async () => {
      const customId = `req-${randomUUID()}`;
      const res = await kirimRequest(pipePath, "GET", "/route-tidak-ada", {
        "x-request-id": customId,
      });
      assert.equal(res.status, 404);
      assert.equal(res.headers["x-request-id"], customId);
      assert.equal(res.json?.["code"], "NOT_FOUND");
      assert.equal(res.json?.["requestId"], customId);
    });

    await jalankanUji("JSON rusak mengembalikan 400 VALIDATION_ERROR dari body-parser mapping", async () => {
      const res = await kirimRequest(pipePath, "POST", "/auth/login", {}, "{rusak-json");
      assert.equal(res.status, 400);
      assert.equal(res.json?.["code"], "VALIDATION_ERROR");
      assert.ok(res.json?.["requestId"]);
    });

    await jalankanUji("Payload > 100kb mengembalikan 413 VALIDATION_ERROR", async () => {
      const res = await kirimRequest(pipePath, "POST", "/auth/login", {}, {
        email: "nabilla@example.com",
        password: "x".repeat(120 * 1024),
      });
      assert.equal(res.status, 413);
      assert.equal(res.json?.["code"], "VALIDATION_ERROR");
    });

    let tokenMahasiswa = "";
    let tokenAdmin = "";

    await jalankanUji("Register sukses (201) lalu duplikat email/NIM dipetakan Prisma P2002 -> 409 CONFLICT", async () => {
      const reg1 = await kirimRequest(pipePath, "POST", "/auth/register", {}, {
        nama: "Nabilla Natasya Putri",
        nim: "240160221029",
        email: "nabilla@example.com",
        password: "PasswordKuat123",
      });
      assert.equal(reg1.status, 201);

      const dupEmail = await kirimRequest(pipePath, "POST", "/auth/register", {}, {
        nama: "Duplikat Email",
        nim: "240160221099",
        email: "nabilla@example.com",
        password: "PasswordKuat123",
      });
      assert.equal(dupEmail.status, 409);
      assert.equal(dupEmail.json?.["code"], "CONFLICT");

      const dupNim = await kirimRequest(pipePath, "POST", "/auth/register", {}, {
        nama: "Duplikat NIM",
        nim: "240160221029",
        email: "lain@example.com",
        password: "PasswordKuat123",
      });
      assert.equal(dupNim.status, 409);
      assert.equal(dupNim.json?.["code"], "CONFLICT");
    });

    await jalankanUji("Login salah mengembalikan 401 UNAUTHORIZED, login valid berhasil", async () => {
      const bad = await kirimRequest(pipePath, "POST", "/auth/login", {}, {
        email: "nabilla@example.com",
        password: "SalahPassword999",
      });
      assert.equal(bad.status, 401);
      assert.equal(bad.json?.["code"], "UNAUTHORIZED");

      const ok = await kirimRequest(pipePath, "POST", "/auth/login", {}, {
        email: "nabilla@example.com",
        password: "PasswordKuat123",
      });
      assert.equal(ok.status, 200);
      const data = ok.json?.["data"] as Record<string, unknown>;
      assert.equal(typeof data["token"], "string");
      tokenMahasiswa = data["token"] as string;
      tokenAdmin = buatToken({ sub: data["id"] as number, role: "admin" });
    });

    await jalankanUji("Akses tanpa token -> 401 UNAUTHORIZED, akses role tidak cukup -> 403 FORBIDDEN", async () => {
      const noTok = await kirimRequest(pipePath, "GET", "/absensi");
      assert.equal(noTok.status, 401);
      assert.equal(noTok.json?.["code"], "UNAUTHORIZED");

      const forbid = await kirimRequest(pipePath, "GET", "/protected/pengguna", {
        authorization: `Bearer ${tokenMahasiswa}`,
      });
      assert.equal(forbid.status, 403);
      assert.equal(forbid.json?.["code"], "FORBIDDEN");
    });

    await jalankanUji("CRUD Absensi lengkap + validasi input + 404 NOT_FOUND terstruktur", async () => {
      const invalidCreate = await kirimRequest(
        pipePath,
        "POST",
        "/absensi",
        { authorization: `Bearer ${tokenMahasiswa}` },
        { nim: "123", nama: "A", tanggal: "bukan-tanggal", status: "Libur" }
      );
      assert.equal(invalidCreate.status, 400);
      assert.equal(invalidCreate.json?.["code"], "VALIDATION_ERROR");
      assert.ok(Array.isArray(invalidCreate.json?.["details"]));

      const created = await kirimRequest(
        pipePath,
        "POST",
        "/absensi",
        { authorization: `Bearer ${tokenMahasiswa}` },
        {
          nim: "240160221029",
          nama: "Nabilla Natasya Putri",
          tanggal: "2026-12-04",
          status: "Hadir",
          keterangan: "Hadir tepat waktu",
        }
      );
      assert.equal(created.status, 201);
      const id = (created.json?.["data"] as Record<string, unknown>)["id"] as number;

      const detail = await kirimRequest(pipePath, "GET", `/absensi/${id}`, {
        authorization: `Bearer ${tokenMahasiswa}`,
      });
      assert.equal(detail.status, 200);

      const notFound = await kirimRequest(pipePath, "GET", "/absensi/999999", {
        authorization: `Bearer ${tokenMahasiswa}`,
      });
      assert.equal(notFound.status, 404);
      assert.equal(notFound.json?.["code"], "NOT_FOUND");

      const updated = await kirimRequest(
        pipePath,
        "PATCH",
        `/absensi/${id}`,
        { authorization: `Bearer ${tokenAdmin}` },
        { status: "Izin", keterangan: "Izin kegiatan himpunan" }
      );
      assert.equal(updated.status, 200);

      const deleted = await kirimRequest(pipePath, "DELETE", `/absensi/${id}`, {
        authorization: `Bearer ${tokenAdmin}`,
      });
      assert.equal(deleted.status, 204);
    });

    await jalankanUji("Programming error tak terduga -> 500 INTERNAL tanpa membocorkan detail error", async () => {
      const res = await kirimRequest(pipePath, "GET", "/uji-error-internal");
      assert.equal(res.status, 500);
      assert.equal(res.json?.["code"], "INTERNAL");
      assert.equal(res.json?.["message"], "Terjadi kesalahan pada server");
      assert.equal(res.bodyText.includes("Kredensial rahasia internal"), false);
      assert.ok(res.json?.["requestId"]);
    });
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.absensi.deleteMany();
    await prisma.pengguna.deleteMany();
    await prisma.$disconnect();
  }

  console.log(`\nRingkasan Uji P12: ${passed} PASS, ${failed} FAIL`);
  if (failed > 0) {
    process.exit(1);
  }
};

run().catch(async (err) => {
  console.error("Kesalahan fatal runner:", err);
  await prisma.$disconnect();
  process.exit(1);
});
