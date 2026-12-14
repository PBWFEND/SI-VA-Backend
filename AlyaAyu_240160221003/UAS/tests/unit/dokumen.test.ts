import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { halamanDokumentasi } from "../../src/docs/halaman.ts";
import { cocokSkema, type Skema } from "../../src/docs/skema.ts";

const kumpulkanRef = (nilai: unknown, hasil: Set<string> = new Set()): Set<string> => {
  if (Array.isArray(nilai)) {
    for (const item of nilai) kumpulkanRef(item, hasil);
    return hasil;
  }
  if (nilai !== null && typeof nilai === "object") {
    const obj = nilai as Record<string, unknown>;
    if (typeof obj.$ref === "string") hasil.add(obj.$ref);
    for (const sub of Object.values(obj)) kumpulkanRef(sub, hasil);
  }
  return hasil;
};

describe("Unit — Dokumen OpenAPI 3.1 dan Pemeriksa Skema", () => {
  it("memiliki metadata OpenAPI 3.1, server, tag, securitySchemes, dan seluruh path utama", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.length > 0);
    assert.ok(dokumenOpenAPI.info.version.length > 0);
    assert.ok(dokumenOpenAPI.servers.length >= 1);
    assert.ok(dokumenOpenAPI.components.securitySchemes.bearerAuth);

    const pathWajib = [
      "/",
      "/health",
      "/ready",
      "/api/health",
      "/openapi.json",
      "/docs",
      "/auth/register",
      "/auth/login",
      "/protected/me",
      "/protected/pengguna",
      "/buku",
      "/buku/{id}",
      "/anggota",
      "/anggota/{id}",
      "/peminjaman",
      "/peminjaman/{id}",
      "/peminjaman/{id}/pengembalian",
      "/pengembalian",
    ];
    for (const path of pathWajib) {
      assert.ok(Object.hasOwn(dokumenOpenAPI.paths, path), `Path ${path} harus terdokumentasi`);
    }

    const operasiTransaksi = [
      dokumenOpenAPI.paths["/peminjaman"]?.get,
      dokumenOpenAPI.paths["/peminjaman"]?.post,
      dokumenOpenAPI.paths["/peminjaman/{id}"]?.get,
      dokumenOpenAPI.paths["/peminjaman/{id}/pengembalian"]?.post,
      dokumenOpenAPI.paths["/pengembalian"]?.get,
    ];
    for (const op of operasiTransaksi) {
      assert.ok(op, "Operasi transaksi harus tersedia");
      assert.deepEqual(op.security, [{ bearerAuth: [] }]);
    }
  });

  it("seluruh $ref di paths dan components merujuk ke schema yang tersedia di components.schemas", () => {
    const refs = kumpulkanRef({ paths: dokumenOpenAPI.paths, components: dokumenOpenAPI.components });
    assert.ok(refs.size > 0);
    for (const ref of refs) {
      const prefix = "#/components/schemas/";
      assert.ok(ref.startsWith(prefix), `Ref tidak valid: ${ref}`);
      const nama = ref.slice(prefix.length);
      assert.ok(Object.hasOwn(dokumenOpenAPI.components.schemas, nama), `Schema ${nama} tidak ditemukan`);
    }
  });

  it("contoh requestBody dan response pada setiap operasi sesuai dengan skema masing-masing", () => {
    const schemas = dokumenOpenAPI.components.schemas;

    for (const [path, metodeMap] of Object.entries(dokumenOpenAPI.paths)) {
      for (const [method, operasi] of Object.entries(metodeMap)) {
        const mediaReq = operasi.requestBody?.content["application/json"];
        if (mediaReq?.example !== undefined) {
          assert.equal(
            cocokSkema(mediaReq.schema, mediaReq.example, schemas),
            true,
            `Contoh requestBody ${method.toUpperCase()} ${path} tidak cocok dengan skema`,
          );
        }

        for (const [status, respons] of Object.entries(operasi.responses)) {
          const mediaRes = respons.content?.["application/json"];
          if (mediaRes?.example !== undefined) {
            assert.equal(
              cocokSkema(mediaRes.schema, mediaRes.example, schemas),
              true,
              `Contoh response ${status} pada ${method.toUpperCase()} ${path} tidak cocok dengan skema`,
            );
          }
        }
      }
    }
  });

  it("cocokSkema menerima payload valid dan menolak payload yang melanggar kontrak", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    const skemaBukuBaru: Skema = { $ref: "#/components/schemas/BukuBaru" };
    const skemaError: Skema = { $ref: "#/components/schemas/ResponsError" };

    assert.equal(
      cocokSkema(
        skemaBukuBaru,
        { isbn: "9780132350884", judul: "Basis Data Modern", penulis: "Alya Ayu Meysha", tahun: 2026, stok: 4 },
        schemas,
      ),
      true,
    );

    // Ditolak karena field wajib hilang, judul kosong, tahun di luar rentang, stok negatif
    assert.equal(cocokSkema(skemaBukuBaru, { judul: "Tanpa Penulis" }, schemas), false);
    assert.equal(
      cocokSkema(skemaBukuBaru, { judul: "", penulis: "Anonim", tahun: 2026, stok: 1 }, schemas),
      false,
    );
    assert.equal(
      cocokSkema(skemaBukuBaru, { judul: "Buku Lama", penulis: "Anonim", tahun: 900, stok: 1 }, schemas),
      false,
    );
    assert.equal(
      cocokSkema(skemaBukuBaru, { judul: "Stok Negatif", penulis: "Anonim", tahun: 2026, stok: -2 }, schemas),
      false,
    );

    assert.equal(
      cocokSkema(
        skemaError,
        { success: false, code: "VALIDATION_ERROR", message: "Data tidak valid", details: ["salah"], requestId: "r-1" },
        schemas,
      ),
      true,
    );
    assert.equal(
      cocokSkema(
        skemaError,
        { success: true, code: "KODE_TIDAK_ADA", message: "Salah", requestId: "r-1" },
        schemas,
      ),
      false,
    );
  });

  it("halamanDokumentasi merender HTML lengkap beserta tautan /openapi.json dan seluruh endpoint", () => {
    const html = halamanDokumentasi(dokumenOpenAPI);
    assert.ok(html.includes("<!doctype html>"));
    assert.ok(html.includes('href="/openapi.json"'));
    assert.ok(html.includes("/auth/login"));
    assert.ok(html.includes("/buku/{id}"));
    assert.ok(html.includes("/peminjaman/{id}/pengembalian"));
    assert.ok(html.includes("Bearer JWT"));
  });

  it("koleksi dan environment Postman valid JSON serta memiliki seluruh request dan variabel transaksi UAS", () => {
    const kumpulkanRequest = (items: unknown[], hasil: Array<Record<string, unknown>> = []) => {
      for (const item of items) {
        const rec = item as Record<string, unknown>;
        if (Array.isArray(rec.item)) kumpulkanRequest(rec.item, hasil);
        else if (rec.request) hasil.push(rec);
      }
      return hasil;
    };

    const collectionRaw = readFileSync(resolve("postman/perpustakaan.postman_collection.json"), "utf8");
    const envRaw = readFileSync(resolve("postman/perpustakaan.postman_environment.json"), "utf8");
    const collection = JSON.parse(collectionRaw) as {
      item: unknown[];
      variable: Array<{ key: string; value: string }>;
    };
    const env = JSON.parse(envRaw) as {
      values: Array<{ key: string; value: string; type: string }>;
    };

    const requests = kumpulkanRequest(collection.item);
    const namaRequests = requests.map((r) => String(r.name));
    const wajibAda = [
      "Login Dosen",
      "Login Staf",
      "Login Mahasiswa",
      "Daftar Buku",
      "Detail Buku",
      "Daftar Anggota",
      "Membuat Peminjaman",
      "Daftar Peminjaman",
      "Detail Peminjaman",
      "Pengembalian Sebagian",
      "Pengembalian Penuh",
      "Daftar Pengembalian",
    ];
    for (const kata of wajibAda) {
      assert.ok(
        namaRequests.some((nama) => nama.includes(kata)),
        `Request Postman '${kata}' harus tersedia`,
      );
    }

    for (const reqItem of requests) {
      const req = reqItem.request as { method?: string; url?: { raw?: string }; body?: { raw?: string } };
      assert.ok(req.method);
      assert.ok(req.url?.raw?.startsWith("{{baseUrl}}/"));
    }

    const varWajib = [
      "baseUrl",
      "tokenDosen",
      "tokenStaf",
      "tokenMahasiswa",
      "peminjamanId",
      "anggotaId",
      "bukuId",
    ];
    const colKeys = new Set(collection.variable.map((v) => v.key));
    const envMap = new Map(env.values.map((v) => [v.key, v.value]));
    for (const kunci of varWajib) {
      assert.ok(colKeys.has(kunci), `Collection variable '${kunci}' wajib ada`);
      assert.ok(envMap.has(kunci), `Environment variable '${kunci}' wajib ada`);
    }
    assert.equal(envMap.get("tokenDosen"), "");
    assert.equal(envMap.get("tokenStaf"), "");
    assert.equal(envMap.get("tokenMahasiswa"), "");
  });
});
