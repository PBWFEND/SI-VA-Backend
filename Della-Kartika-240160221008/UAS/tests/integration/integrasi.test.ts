import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import {
  assertRequestIdContract,
  disconnectTestDatabase,
  getTestAuthHeaders,
  resetTestDatabase,
  startTestServer,
  stopTestServer,
} from "../helpers.ts";

const sesuaiDokumen = (namaSkema: string, nilai: unknown): boolean =>
  cocokSkema(
    { $ref: `#/components/schemas/${namaSkema}` },
    nilai,
    dokumenOpenAPI.components.schemas
  );

describe("Integration Test — Dokumentasi OpenAPI & Kesesuaian Kontrak API Absensi", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    const handle = await startTestServer();
    server = handle.server;
    baseUrl = handle.baseUrl;
  });

  beforeEach(async () => {
    await resetTestDatabase();
  });

  after(async () => {
    await stopTestServer(server);
    await disconnectTestDatabase();
  });

  it("GET /openapi.json mengembalikan dokumen OpenAPI 3.1.0 valid dengan header no-store", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assertRequestIdContract(res);

    const doc = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(doc.openapi, "3.1.0");
    assert.ok(Object.hasOwn(doc.paths, "/api/absensi"));
    assert.ok(Object.hasOwn(doc.paths, "/api/absensi/{id}"));
  });

  it("GET /docs mengembalikan HTML berisi identitas API, endpoint Absensi, dan tautan /openapi.json", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /text\/html/);
    assertRequestIdContract(res);

    const html = await res.text();
    assert.match(html, /API Sistem Informasi Absensi Mahasiswa/);
    assert.match(html, /GET.*\/api\/absensi/);
    assert.match(html, /POST.*\/api\/absensi/);
    assert.match(html, /PATCH.*\/api\/absensi\/\{id\}/);
    assert.match(html, /DELETE.*\/api\/absensi\/\{id\}/);
    assert.match(html, /\/openapi\.json/);
  });

  it("GET /health dan GET /ready sesuai dengan skema ResponsSehat dan ResponsSiap", async () => {
    const resHealth = await fetch(`${baseUrl}/health`);
    assert.equal(resHealth.status, 200);
    assertRequestIdContract(resHealth);

    const healthBody = (await resHealth.json()) as unknown;
    assert.equal(sesuaiDokumen("ResponsSehat", healthBody), true);

    const resReady = await fetch(`${baseUrl}/ready`);
    assert.equal(resReady.status, 200);
    assertRequestIdContract(resReady);

    const readyBody = (await resReady.json()) as unknown;
    assert.equal(sesuaiDokumen("ResponsSiap", readyBody), true);
  });

  it("GET /api/absensi dan GET /api/absensi/:id sesuai dengan skema OpenAPI", async () => {
    const adminHeaders = getTestAuthHeaders("ADMIN");
    const listRes = await fetch(`${baseUrl}/api/absensi?status=Hadir`, {
      headers: adminHeaders,
    });
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as unknown;
    assert.equal(sesuaiDokumen("ResponsDaftarAbsensi", listBody), true);

    const detailRes = await fetch(`${baseUrl}/api/absensi/1`, {
      headers: adminHeaders,
    });
    assert.equal(detailRes.status, 200);
    const detailBody = (await detailRes.json()) as unknown;
    assert.equal(sesuaiDokumen("ResponsAbsensi", detailBody), true);
  });

  it("POST, PATCH, dan DELETE /api/absensi sesuai dengan skema OpenAPI", async () => {
    const adminHeaders = getTestAuthHeaders("ADMIN");
    const postRes = await fetch(`${baseUrl}/api/absensi`, {
      method: "POST",
      headers: { ...adminHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        anggotaId: 1,
        tanggal: "2026-12-17T00:00:00.000Z",
        waktuMasuk: "08:00",
        status: "Hadir",
        keterangan: "Pengujian kontrak OpenAPI",
      }),
    });
    assert.equal(postRes.status, 201);
    const postBody = (await postRes.json()) as { data: { id: number } };
    assert.equal(sesuaiDokumen("ResponsAbsensi", postBody), true);

    const patchRes = await fetch(`${baseUrl}/api/absensi/${postBody.data.id}`, {
      method: "PATCH",
      headers: { ...adminHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Sakit" }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = (await patchRes.json()) as unknown;
    assert.equal(sesuaiDokumen("ResponsAbsensi", patchBody), true);

    const delRes = await fetch(`${baseUrl}/api/absensi/${postBody.data.id}`, {
      method: "DELETE",
      headers: adminHeaders,
    });
    assert.equal(delRes.status, 204);
    assert.equal(await delRes.text(), "");
  });

  it("Respons error (400 VALIDATION_ERROR & 404 NOT_FOUND) sesuai skema ResponsError dan header X-Request-Id", async () => {
    const adminHeaders = getTestAuthHeaders("ADMIN");
    const badRes = await fetch(`${baseUrl}/api/absensi`, {
      method: "POST",
      headers: { ...adminHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ anggotaId: 0, status: "Bolos" }),
    });
    assert.equal(badRes.status, 400);
    const badBody = (await badRes.json()) as { requestId?: string; code: string };
    assertRequestIdContract(badRes, badBody);
    assert.equal(badBody.code, "VALIDATION_ERROR");
    assert.equal(sesuaiDokumen("ResponsError", badBody), true);

    const notFoundRes = await fetch(`${baseUrl}/api/absensi/999999`, {
      headers: adminHeaders,
    });
    assert.equal(notFoundRes.status, 404);
    const notFoundBody = (await notFoundRes.json()) as { requestId?: string; code: string };
    assertRequestIdContract(notFoundRes, notFoundBody);
    assert.equal(notFoundBody.code, "NOT_FOUND");
    assert.equal(sesuaiDokumen("ResponsError", notFoundBody), true);
  });
});
