import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, type Skema } from "../../src/docs/skema.ts";
import { amankanHtml } from "../../src/docs/halaman.ts";

describe("Unit Test — Kontrak OpenAPI 3.1 Sistem Informasi Perpustakaan", () => {
  it("memiliki metadata OpenAPI 3.1.0, servers, tags, paths, dan components lengkap", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.length > 0);
    assert.ok(dokumenOpenAPI.servers.length > 0);
    assert.ok(dokumenOpenAPI.tags.length >= 4);
    assert.ok(Object.keys(dokumenOpenAPI.paths).length >= 6);
    assert.ok(dokumenOpenAPI.components.schemas.Buku);
    assert.ok(dokumenOpenAPI.components.schemas.Anggota);
    assert.ok(dokumenOpenAPI.components.schemas.ResponsError);
  });

  it("contoh pada seluruh components.schemas sesuai dengan definisi skemanya", () => {
    const kamus = dokumenOpenAPI.components.schemas;
    for (const [nama, skema] of Object.entries(kamus)) {
      if (skema.example !== undefined) {
        const cocok = cocokSkema(skema, skema.example, kamus);
        assert.equal(cocok, true, `Contoh pada skema ${nama} tidak valid`);
      }
    }
  });

  it("menerima variasi kode pada ResponsError termasuk RATE_LIMITED dan INTERNAL", () => {
    const kamus = dokumenOpenAPI.components.schemas;
    const skemaError: Skema = { $ref: "#/components/schemas/ResponsError" };

    for (const code of [
      "VALIDATION_ERROR",
      "UNAUTHORIZED",
      "FORBIDDEN",
      "NOT_FOUND",
      "CONFLICT",
      "RATE_LIMITED",
      "INTERNAL",
    ]) {
      const ok = cocokSkema(
        skemaError,
        {
          success: false,
          code,
          message: `Contoh error ${code}`,
          requestId: "11111111-2222-4333-8444-555555555555",
        },
        kamus
      );
      assert.equal(ok, true, `ResponsError harus menerima kode ${code}`);
    }
  });

  it("menyertakan dokumentasi DELETE /buku/{id} dan status 429 pada endpoint auth dan tulis", () => {
    assert.ok(dokumenOpenAPI.paths["/buku/{id}"]?.delete?.responses["204"]);
    assert.ok(dokumenOpenAPI.paths["/buku/{id}"]?.delete?.responses["404"]);
    assert.ok(dokumenOpenAPI.paths["/auth/login"]?.post?.responses["429"]);
    assert.ok(dokumenOpenAPI.paths["/buku"]?.post?.responses["429"]);
  });

  it("menyanitasi karakter HTML berbahaya pada halaman dokumentasi", () => {
    const aman = amankanHtml('<script>alert("xss")</script>');
    assert.equal(aman, "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
  });
});
