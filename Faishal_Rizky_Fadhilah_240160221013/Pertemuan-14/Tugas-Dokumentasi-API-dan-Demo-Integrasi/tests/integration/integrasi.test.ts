import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app, resetBukuP14 } from "../../app.ts";
import { jalankanClientDemo } from "../../client.ts";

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

beforeEach(() => resetBukuP14());

after(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("Integration Test — Docs & Client Demo P14", () => {
  it("client demo membaca /openapi.json, mengirim POST & GET, serta memvalidasi skema", async () => {
    const out = await jalankanClientDemo(baseUrl);
    assert.equal(out.openapiVersion, "3.1.0");
    assert.equal(out.pathCount, 2);
    assert.equal(out.judul, "Kontrak OpenAPI");
  });

  it("endpoint /docs mengembalikan HTML 200", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.equal(res.status, 200);
    assert.ok((await res.text()).includes("/openapi.json"));
  });
});
