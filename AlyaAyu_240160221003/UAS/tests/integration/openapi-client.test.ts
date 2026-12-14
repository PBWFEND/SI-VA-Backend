import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import {
  buatTokenUji,
  hentikanApp,
  jalankanSeed,
  mulaiApp,
  PASSWORD_DEMO,
  prisma,
} from "../helpers.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import {
  bacaKontrakDariServer,
  jalankanAlurTransaksiClient,
  jalankanClientIntegrasi,
  panggilSesuaiKontrak,
} from "../../client-api.ts";

let server: Server;
let baseUrl: string;
let tokenDosen: string;

before(async () => {
  await prisma.detailPengembalian.deleteMany();
  await prisma.pengembalian.deleteMany();
  await prisma.detailPeminjaman.deleteMany();
  await prisma.peminjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
  tokenDosen = buatTokenUji(1, "dosen");
});

after(async () => {
  await prisma.$disconnect();
  await hentikanApp(server);
});

describe("Integrasi — Endpoint /openapi.json, /docs, dan Client Berbasis Kontrak", () => {
  it("GET /openapi.json dan GET /docs menyajikan kontrak tunggal yang konsisten", async () => {
    const resJson = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(resJson.status, 200);
    assert.equal(resJson.headers.get("cache-control"), "no-store");
    assert.match(resJson.headers.get("content-type") ?? "", /application\/json/);
    const jsonKontrak = (await resJson.json()) as Record<string, unknown>;
    assert.deepEqual(jsonKontrak, dokumenOpenAPI);

    const resDocs = await fetch(`${baseUrl}/docs`);
    assert.equal(resDocs.status, 200);
    assert.equal(resDocs.headers.get("cache-control"), "no-store");
    assert.match(resDocs.headers.get("content-type") ?? "", /text\/html/);
    const html = await resDocs.text();
    assert.ok(html.includes(dokumenOpenAPI.info.title));
    assert.ok(html.includes("/buku"));
  });

  it("response aktual CRUD /buku dan error terstruktur sesuai dengan skema OpenAPI dari server", async () => {
    const dokumen = await bacaKontrakDariServer(baseUrl);
    const schemas = dokumen.components.schemas;

    const tambah = await panggilSesuaiKontrak<{ success: boolean; data: { id: number; judul: string } }>(
      baseUrl,
      dokumen,
      {
        pathTemplate: "/buku",
        method: "post",
        token: tokenDosen,
        body: {
          isbn: "9780132350884",
          judul: "Verifikasi Kontrak OpenAPI",
          penulis: "Alya Ayu Meysha",
          tahun: 2026,
          stok: 8,
        },
      },
    );
    assert.equal(tambah.status, 201);
    assert.equal(tambah.sesuaiSkema, true);
    const bukuId = tambah.data.data.id;

    const detail = await panggilSesuaiKontrak(baseUrl, dokumen, {
      pathTemplate: "/buku/{id}",
      method: "get",
      pathParams: { id: bukuId },
    });
    assert.equal(detail.status, 200);
    assert.equal(detail.sesuaiSkema, true);

    const ubah = await panggilSesuaiKontrak(baseUrl, dokumen, {
      pathTemplate: "/buku/{id}",
      method: "patch",
      pathParams: { id: bukuId },
      token: tokenDosen,
      body: { stok: 12 },
    });
    assert.equal(ubah.status, 200);
    assert.equal(ubah.sesuaiSkema, true);

    const gagalAuth = await panggilSesuaiKontrak<{ success: false; code: string }>(baseUrl, dokumen, {
      pathTemplate: "/protected/me",
      method: "get",
    });
    assert.equal(gagalAuth.status, 401);
    assert.equal(gagalAuth.data.code, "UNAUTHORIZED");
    assert.equal(gagalAuth.sesuaiSkema, true);

    const hapus = await panggilSesuaiKontrak(baseUrl, dokumen, {
      pathTemplate: "/buku/{id}",
      method: "delete",
      pathParams: { id: bukuId },
      token: tokenDosen,
    });
    assert.equal(hapus.status, 204);

    // Memastikan pemeriksaan skema menolak struktur yang menyimpang dari kontrak
    const skemaDaftarBuku = dokumen.paths["/buku"]?.get?.responses["200"]?.content?.["application/json"]?.schema;
    assert.ok(skemaDaftarBuku);
    assert.equal(cocokSkema(skemaDaftarBuku, { salah: true }, schemas), false);
  });

  it("client berbasis kontrak menjalankan alur multi-request dan menolak path/status di luar kontrak", async () => {
    const dokumen = await bacaKontrakDariServer(baseUrl);
    const hasil = await jalankanClientIntegrasi(baseUrl);

    assert.equal(hasil.judulApi, dokumen.info.title);
    assert.equal(hasil.healthStatus, 200);
    assert.ok(hasil.totalBuku >= 0);
    assert.equal(hasil.errorStatus, 400);
    assert.equal(hasil.errorKode, "VALIDATION_ERROR");

    await assert.rejects(
      () =>
        panggilSesuaiKontrak(baseUrl, dokumen, {
          pathTemplate: "/tidak-terdokumentasi",
          method: "get",
        }),
      /tidak ditemukan di dokumen OpenAPI/,
    );
  });

  it("client transaksi menjalankan alur peminjaman dan pengembalian sebagian/penuh sesuai kontrak tanpa membocorkan token/password", async () => {
    await prisma.detailPengembalian.deleteMany();
    await prisma.pengembalian.deleteMany();
    await prisma.detailPeminjaman.deleteMany();
    await prisma.peminjaman.deleteMany();
    await prisma.buku.deleteMany();
    await prisma.anggota.deleteMany();
    await prisma.pengguna.deleteMany();
    await jalankanSeed();

    const logTerekam: string[] = [];
    const logAsli = console.log;
    console.log = (...args: unknown[]) => {
      logTerekam.push(args.map(String).join(" "));
    };

    try {
      const hasilTransaksi = await jalankanAlurTransaksiClient(baseUrl, {
        email: "staf@perpustakaan.test",
        password: PASSWORD_DEMO,
        catatan: "Verifikasi Client Transaksi 4E",
      });

      assert.equal(hasilTransaksi.statusAwal, "DIPINJAM");
      assert.equal(hasilTransaksi.statusSebagian, "SEBAGIAN_DIKEMBALIKAN");
      assert.equal(hasilTransaksi.statusAkhir, "SELESAI");
      assert.ok(hasilTransaksi.totalHistoriPengembalian >= 1);
      assert.equal(hasilTransaksi.stokAkhir, hasilTransaksi.stokSebelum);

      const gabunganLog = `${logTerekam.join("\n")}\n${JSON.stringify(hasilTransaksi)}`;
      assert.equal(gabunganLog.includes(PASSWORD_DEMO), false);
      assert.equal(gabunganLog.includes("eyJ"), false);
    } finally {
      console.log = logAsli;
    }

    await assert.rejects(
      () =>
        jalankanAlurTransaksiClient(baseUrl, {
          email: "staf@perpustakaan.test",
          password: "PasswordSalah123!",
        }),
      /Login petugas gagal dengan HTTP 401/,
    );
  });
});
