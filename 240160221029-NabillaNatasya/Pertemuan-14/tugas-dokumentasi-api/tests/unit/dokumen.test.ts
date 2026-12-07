import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

describe("Unit Test Dokumen & Skema OpenAPI 3.1.0", () => {
  it("Dokumen OpenAPI memakai versi 3.1.0 dan mendefinisikan endpoint utama beserta endpoint umum/docs", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.paths["/"]);
    assert.ok(dokumenOpenAPI.paths["/docs"]);
    assert.ok(dokumenOpenAPI.paths["/openapi.json"]);
    assert.ok(dokumenOpenAPI.paths["/api/health"]);
    assert.ok(dokumenOpenAPI.paths["/auth/register"]);
    assert.ok(dokumenOpenAPI.paths["/auth/login"]);
    assert.ok(dokumenOpenAPI.paths["/protected/me"]);
    assert.ok(dokumenOpenAPI.paths["/absensi"]);
    assert.ok(dokumenOpenAPI.paths["/absensi/{id}"]);
  });

  it("Semua schema yang memiliki example valid terhadap aturan skemanya sendiri", () => {
    const schemas = dokumenOpenAPI.components?.schemas ?? {};
    for (const [nama, skema] of Object.entries(schemas)) {
      if (skema.example !== undefined) {
        const masalah = cocokSkema(skema.example, skema, dokumenOpenAPI, `$${nama}`);
        assert.deepEqual(masalah, [], `Example pada skema ${nama} tidak valid: ${masalah.join("; ")}`);
      }
    }
  });

  it("RegisterInput & LoginInput mewajibkan email minLength 5 dan StatusAbsensiInput menerima case-insensitive", () => {
    const regSchema = dokumenOpenAPI.components?.schemas?.["RegisterInput"]!;
    const loginSchema = dokumenOpenAPI.components?.schemas?.["LoginInput"]!;
    assert.equal(regSchema.properties?.["email"]?.minLength, 5);
    assert.equal(loginSchema.properties?.["email"]?.minLength, 5);
    assert.ok(cocokSkema({ email: "a@b", password: "PasswordKuat123" }, loginSchema, dokumenOpenAPI).length > 0);

    const statusInputSchema = dokumenOpenAPI.components?.schemas?.["StatusAbsensiInput"]!;
    assert.deepEqual(cocokSkema("Hadir", statusInputSchema, dokumenOpenAPI), []);
    assert.deepEqual(cocokSkema("hadir", statusInputSchema, dokumenOpenAPI), []);
    assert.deepEqual(cocokSkema("IZIN", statusInputSchema, dokumenOpenAPI), []);
    assert.ok(cocokSkema("Cuti", statusInputSchema, dokumenOpenAPI).length > 0);
  });

  it("Endpoint POST/PATCH/PUT mendokumentasikan 413 dan seluruh endpoint di bawah global rate limiter mendokumentasikan 429", () => {
    const postAuthLogin = dokumenOpenAPI.paths["/auth/login"]?.["post"] as { responses?: Record<string, unknown> };
    const postAuthReg = dokumenOpenAPI.paths["/auth/register"]?.["post"] as { responses?: Record<string, unknown> };
    const postAbsensi = dokumenOpenAPI.paths["/absensi"]?.["post"] as { responses?: Record<string, unknown> };
    const patchAbsensi = dokumenOpenAPI.paths["/absensi/{id}"]?.["patch"] as { responses?: Record<string, unknown> };
    const putAbsensi = dokumenOpenAPI.paths["/absensi/{id}"]?.["put"] as { responses?: Record<string, unknown> };
    assert.ok(postAuthLogin?.responses?.["413"]);
    assert.ok(postAuthReg?.responses?.["413"]);
    assert.ok(postAbsensi?.responses?.["413"]);
    assert.ok(patchAbsensi?.responses?.["413"]);
    assert.ok(putAbsensi?.responses?.["413"]);

    const endpoints429: Array<[string, string]> = [
      ["/", "get"],
      ["/docs", "get"],
      ["/openapi.json", "get"],
      ["/api/health", "get"],
      ["/protected/me", "get"],
      ["/protected/staf", "get"],
      ["/protected/pengguna", "get"],
      ["/absensi", "get"],
      ["/absensi", "post"],
      ["/absensi/{id}", "get"],
      ["/absensi/{id}", "patch"],
      ["/absensi/{id}", "put"],
      ["/absensi/{id}", "delete"],
    ];
    for (const [p, m] of endpoints429) {
      const op = dokumenOpenAPI.paths[p]?.[m] as { responses?: Record<string, unknown> };
      assert.ok(op?.responses?.["429"], `Endpoint ${m.toUpperCase()} ${p} wajib mendokumentasikan 429`);
    }

    const delAbsensi = dokumenOpenAPI.paths["/absensi/{id}"]?.["delete"] as { responses?: Record<string, unknown> };
    assert.ok(delAbsensi?.responses?.["204"]);
    assert.ok(delAbsensi?.responses?.["404"]);
  });

  it("cocokSkema menolak payload yang melanggar tipe, pattern, atau required field", () => {
    const absensiBaru = dokumenOpenAPI.components?.schemas?.["AbsensiBaru"]!;
    const masalah = cocokSkema(
      { nim: "123", nama: "A", tanggal: "2026-12-04", status: "Cuti", extra: true },
      absensiBaru,
      dokumenOpenAPI
    );
    assert.ok(masalah.length >= 4);
  });
});
