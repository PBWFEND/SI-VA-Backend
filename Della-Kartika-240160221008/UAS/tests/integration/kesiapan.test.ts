import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import express from "express";
import { requestLogger } from "../../src/middleware/requestLogger.ts";
import { buatHealthRoutes } from "../../src/routes/health.routes.ts";
import {
  assertRequestIdContract,
  disconnectTestDatabase,
  startTestServer,
  stopTestServer,
} from "../helpers.ts";

describe("Integration Test — Liveness (/health), Readiness (/ready), dan CORS", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    const handle = await startTestServer();
    server = handle.server;
    baseUrl = handle.baseUrl;
  });

  after(async () => {
    await stopTestServer(server);
    await disconnectTestDatabase();
  });

  it("GET /health mengembalikan HTTP 200 dengan versi, uptimeDetik, dan X-Request-Id", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);

    const body = (await res.json()) as {
      success: boolean;
      data: {
        status: string;
        environment: string;
        version: string;
        uptimeDetik: number;
        requestId: string;
      };
    };

    assertRequestIdContract(res);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
    assert.equal(typeof body.data.version, "string");
    assert.equal(typeof body.data.uptimeDetik, "number");
  });

  it("GET /ready mengembalikan HTTP 200 ketika konfigurasi dan SQLite siap", async () => {
    const res = await fetch(`${baseUrl}/ready`);
    assert.equal(res.status, 200);
    assertRequestIdContract(res);

    const body = (await res.json()) as {
      success: boolean;
      data: {
        status: string;
        pemeriksaan: { konfigurasi: boolean; database: boolean };
      };
    };

    assert.equal(body.success, true);
    assert.equal(body.data.status, "siap");
    assert.deepEqual(body.data.pemeriksaan, {
      konfigurasi: true,
      database: true,
    });
  });

  it("GET /ready mengembalikan HTTP 503 ketika pemeriksaan database gagal", async () => {
    const appGagal = express();
    appGagal.use(requestLogger);
    appGagal.use(buatHealthRoutes(async () => false));

    const serverGagal = await new Promise<Server>((resolve) => {
      const srv = appGagal.listen(0, "127.0.0.1", () => resolve(srv));
    });

    try {
      const address = serverGagal.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${address.port}/ready`);
      assert.equal(res.status, 503);
      assertRequestIdContract(res);

      const body = (await res.json()) as {
        success: boolean;
        data: {
          status: string;
          pemeriksaan: { konfigurasi: boolean; database: boolean };
        };
      };

      assert.equal(body.success, false);
      assert.equal(body.data.status, "belum");
      assert.deepEqual(body.data.pemeriksaan, {
        konfigurasi: true,
        database: false,
      });
    } finally {
      await stopTestServer(serverGagal);
    }
  });

  it("OPTIONS preflight menyertakan header CORS yang terkonfigurasi", async () => {
    const res = await fetch(`${baseUrl}/api/absensi`, {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:3000" },
    });

    assert.equal(res.status, 204);
    assert.equal(
      res.headers.get("access-control-allow-origin"),
      "http://localhost:3000"
    );
    assert.match(
      res.headers.get("access-control-allow-methods") ?? "",
      /GET,POST,PATCH,DELETE,OPTIONS/
    );
  });
});
