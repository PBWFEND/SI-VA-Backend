import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { createLogger } from "../src/logger/logger.ts";
import { bacaKonfigurasi } from "../src/config/env.ts";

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

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("Pertemuan 12 — Ketahanan Operasional", () => {
  it("GET /api/buku/:id tidak ditemukan mengembalikan 404 NOT_FOUND + requestId", async () => {
    const res = await fetch(`${baseUrl}/api/buku/999`);
    const body = (await res.json()) as Record<string, any>;
    assert.equal(res.status, 404);
    assert.equal(body.code, "NOT_FOUND");
    assert.equal(body.requestId, res.headers.get("x-request-id"));
  });

  it("FORBIDDEN dipetakan ke 403 oleh error handler terpusat", async () => {
    const res = await fetch(`${baseUrl}/api/admin-only`);
    const body = (await res.json()) as Record<string, any>;
    assert.equal(res.status, 403);
    assert.equal(body.code, "FORBIDDEN");
  });

  it("LOG_LEVEL=warn menyaring log debug/info dan meredaksi password menjadi [REDACTED]", () => {
    const lines: string[] = [];
    const logger = createLogger("warn", (l) => lines.push(l));
    assert.equal(logger.debug("pesan debug"), null);
    assert.equal(logger.info("pesan info"), null);
    logger.warn("percobaan login", { email: "faishal@example.com", password: "rahasia-sangat-panjang" });
    assert.equal(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.equal(parsed.password, "[REDACTED]");
    assert.ok(!lines[0].includes("rahasia-sangat-panjang"));
  });

  it("bacaKonfigurasi melaporkan seluruh error environment sekaligus", () => {
    assert.throws(
      () => bacaKonfigurasi({ PORT: "70000", LOG_LEVEL: "verbose", SHUTDOWN_TIMEOUT_MS: "10" }),
      /PORT tidak valid[\s\S]*LOG_LEVEL tidak valid[\s\S]*SHUTDOWN_TIMEOUT_MS tidak valid/
    );
  });
});
