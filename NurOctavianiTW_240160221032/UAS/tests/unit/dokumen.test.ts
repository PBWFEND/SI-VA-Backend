import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { amankanHtml } from "../../src/docs/halaman.ts";

describe("Unit Test — Kontrak OpenAPI 3.1", () => {
  it("contoh pada seluruh components.schemas sesuai definisinya", () => {
    const kamus = dokumenOpenAPI.components.schemas;
    for (const [nama, skema] of Object.entries(kamus)) {
      if (skema.example !== undefined) {
        assert.equal(cocokSkema(skema, skema.example, kamus), true, `Contoh ${nama} invalid`);
      }
    }
  });

  it("menyanitasi karakter HTML pada halaman /docs", () => {
    assert.equal(
      amankanHtml("<script>x</script>"),
      "&lt;script&gt;x&lt;/script&gt;"
    );
  });
});
