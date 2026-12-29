import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import type http from "node:http";
import { createLatihanServer } from "./src/server.ts";
import { forbiddenError, notFoundError } from "./src/errors/app-error.ts";
import { writeLog } from "./src/logger.ts";
import { loadConfig } from "./src/config.ts";

let server: http.Server | undefined;
let baseUrl = process.env.API_BASE_URL?.replace(/\/$/, "") ?? "";

before(async () => {
  if (!baseUrl) {
    server = createLatihanServer();
    await new Promise<void>((resolve, reject) => {
      server!.once("listening", resolve);
      server!.once("error", reject);
      server!.listen(0, "127.0.0.1");
    });
    const addr = server.address();
    assert.ok(addr && typeof addr !== "string");
    baseUrl = `http://127.0.0.1:${addr.port}`;
  }
});

after(async () => {
  if (server?.listening) {
    await new Promise<void>((resolve, reject) => {
      server!.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

test("1a. GET /api/buku/1 mengembalikan 200 dengan detail buku dan X-Request-Id", async () => {
  const response = await fetch(`${baseUrl}/api/buku/1`, {
    headers: { "x-request-id": "req-latihan-buku-200" },
  });
  const body = (await response.json()) as {
    success: boolean;
    data: { id: number; judul: string };
    requestId: string;
  };

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.id, 1);
  assert.equal(body.requestId, "req-latihan-buku-200");
  assert.equal(response.headers.get("x-request-id"), "req-latihan-buku-200");
});

test("1b. GET /api/buku/abc mengembalikan 400 VALIDATION_ERROR", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);
  const body = (await response.json()) as {
    success: boolean;
    code: string;
    requestId: string;
  };

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
  assert.ok(body.requestId);
});

test("1c. GET /api/buku/999999 mengembalikan 404 NOT_FOUND via AppError", async () => {
  const errObj = notFoundError("Buku dengan id 999999 tidak ditemukan");
  assert.equal(errObj.statusCode, 404);
  assert.equal(errObj.code, "NOT_FOUND");

  const response = await fetch(`${baseUrl}/api/buku/999999`);
  const body = (await response.json()) as {
    success: boolean;
    code: string;
    message: string;
    requestId: string;
  };

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.code, "NOT_FOUND");
  assert.match(body.message, /tidak ditemukan/i);
  assert.ok(body.requestId);
});

test("2. forbiddenError dan GET /api/admin menolak role MAHASISWA dengan 403 FORBIDDEN", async () => {
  const errObj = forbiddenError();
  assert.equal(errObj.statusCode, 403);
  assert.equal(errObj.code, "FORBIDDEN");

  const noAuth = await fetch(`${baseUrl}/api/admin`);
  assert.equal(noAuth.status, 401);

  const denied = await fetch(`${baseUrl}/api/admin`, {
    headers: { Authorization: "Bearer token-mahasiswa-latihan" },
  });
  const deniedBody = (await denied.json()) as {
    success: boolean;
    code: string;
    requestId: string;
  };
  assert.equal(denied.status, 403);
  assert.equal(deniedBody.success, false);
  assert.equal(deniedBody.code, "FORBIDDEN");
  assert.ok(deniedBody.requestId);

  const allowed = await fetch(`${baseUrl}/api/admin`, {
    headers: { Authorization: "Bearer token-admin-latihan" },
  });
  assert.equal(allowed.status, 200);
});

test("3. LOG_LEVEL=debug menampilkan debug/info/warn/error; LOG_LEVEL=warn hanya warn/error", () => {
  const prevLevel = process.env.LOG_LEVEL;
  try {
    process.env.LOG_LEVEL = "debug";
    const debugLines: string[] = [];
    writeLog("debug", "cek.debug", undefined, (l) => debugLines.push(l));
    writeLog("info", "cek.info", undefined, (l) => debugLines.push(l));
    writeLog("warn", "cek.warn", undefined, (l) => debugLines.push(l));
    writeLog("error", "cek.error", undefined, (l) => debugLines.push(l));
    assert.equal(debugLines.length, 4);

    process.env.LOG_LEVEL = "warn";
    const warnLines: string[] = [];
    writeLog("debug", "cek.debug", undefined, (l) => warnLines.push(l));
    writeLog("info", "cek.info", undefined, (l) => warnLines.push(l));
    writeLog("warn", "cek.warn", undefined, (l) => warnLines.push(l));
    writeLog("error", "cek.error", undefined, (l) => warnLines.push(l));
    assert.equal(warnLines.length, 2);
    assert.ok(warnLines.every((l) => l.includes('"warn"') || l.includes('"error"')));
  } finally {
    if (prevLevel === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prevLevel;
  }
});

test("4. Logger menyamarkan password, token, authorization menjadi [REDACTED]", () => {
  const prevLevel = process.env.LOG_LEVEL;
  try {
    process.env.LOG_LEVEL = "info";
    let captured = "";
    writeLog(
      "info",
      "percobaan login",
      {
        email: "mahasiswa@example.com",
        password: "PasswordRahasia123",
        token: "jwt-rahasia",
        headers: { authorization: "Bearer abc.def.ghi" },
      },
      (line) => {
        captured = line;
      },
    );

    assert.equal(captured.includes("PasswordRahasia123"), false);
    assert.equal(captured.includes("jwt-rahasia"), false);
    assert.equal(captured.includes("abc.def.ghi"), false);

    const parsed = JSON.parse(captured) as {
      context: {
        email: string;
        password: string;
        token: string;
        headers: { authorization: string };
      };
    };
    assert.equal(parsed.context.email, "mahasiswa@example.com");
    assert.equal(parsed.context.password, "[REDACTED]");
    assert.equal(parsed.context.token, "[REDACTED]");
    assert.equal(parsed.context.headers.authorization, "[REDACTED]");
  } finally {
    if (prevLevel === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prevLevel;
  }
});

test("6. PORT=abc gagal saat validasi konfigurasi startup dengan pesan jelas", () => {
  assert.throws(
    () => loadConfig({ PORT: "abc", LOG_LEVEL: "info" }),
    /PORT harus bilangan bulat positif.*abc/,
  );

  const proc = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "src/server.ts"],
    {
      cwd: new URL(".", import.meta.url),
      env: { ...process.env, PORT: "abc" },
      encoding: "utf8",
    },
  );
  assert.notEqual(proc.status, 0);
  assert.match(proc.stderr, /PORT harus bilangan bulat positif.*abc/);
});
