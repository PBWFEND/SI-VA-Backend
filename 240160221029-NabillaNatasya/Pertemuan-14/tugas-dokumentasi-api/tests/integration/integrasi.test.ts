import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { jalankanSkenarioClient, pastikanSkema, pastikanStatus } from "../../client.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import {
  bersihkanDatabase,
  mulaiServerUji,
  tutupDatabaseUji,
  type ServerUji,
} from "../helpers.ts";

describe("Integration Test Keselarasan Server, OpenAPI Spec, dan Client", () => {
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

  it("GET /, GET /openapi.json & GET /docs sesuai dengan kontrak OpenAPI dan header Cache-Control", async () => {
    const root = await srv.kirim("GET", "/");
    pastikanStatus(dokumenOpenAPI, "GET", "/", root.status, 200);
    pastikanSkema(dokumenOpenAPI, "GET", "/", 200, root.json);

    const spec = await srv.kirim("GET", "/openapi.json");
    assert.equal(spec.status, 200);
    assert.equal(spec.headers["cache-control"], "no-store");
    assert.equal(spec.json?.["openapi"], "3.1.0");
    pastikanSkema(dokumenOpenAPI, "GET", "/openapi.json", 200, spec.json);

    const docs = await srv.kirim("GET", "/docs");
    assert.equal(docs.status, 200);
    assert.equal(docs.headers["cache-control"], "no-store");
    assert.match(docs.headers["content-type"] ?? "", /text\/html/);
    assert.match(docs.text, /swagger-ui/);
  });

  it("Client integrasi (jalankanSkenarioClient) lulus end-to-end dan semua respons cocok dengan kontrak OpenAPI", async () => {
    const hasil = await jalankanSkenarioClient(async (method, path, body, headers) => {
      const res = await srv.kirim(method, path, body, headers);
      return {
        status: res.status,
        headers: res.headers,
        json: res.json,
      };
    });

    assert.ok(hasil.absensiId > 0);
    assert.match(hasil.emailUji, /^client\.\d+@example\.com$/);
  });
});
