import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  hentikanApp,
  jalankanSeed,
  jsonRequest,
  kirim,
  mulaiApp,
  PASSWORD_DEMO,
  prisma,
  sebagaiObjek,
} from "../helpers.ts";

let server: Server;
let baseUrl: string;

const kosongkanDbUji = async (): Promise<void> => {
  await prisma.detailPengembalian.deleteMany();
  await prisma.pengembalian.deleteMany();
  await prisma.detailPeminjaman.deleteMany();
  await prisma.peminjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
};

const loginSebagai = async (email: string): Promise<{ token: string; id: number }> => {
  const res = await kirim(
    baseUrl,
    "/auth/login",
    jsonRequest("POST", { email, password: PASSWORD_DEMO }),
  );
  assert.equal(res.status, 200);
  const data = (sebagaiObjek(res.body).data ?? {}) as { token: string; id: number };
  return { token: data.token, id: data.id };
};

before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
});

after(async () => {
  await prisma.$disconnect();
  await hentikanApp(server);
});

beforeEach(async () => {
  await kosongkanDbUji();
});

describe("Integrasi Seed, ISBN, Peminjaman & Pengembalian (Tahap 4D)", () => {
  it("seed idempotent membuat akun demo ter-hash scrypt, login berhasil, dan dijalankan dua kali tanpa duplikasi", async () => {
    const pertama = await jalankanSeed();
    const kedua = await jalankanSeed();
    assert.deepEqual(pertama, { pengguna: 3, buku: 5, anggota: 5 });
    assert.deepEqual(kedua, { pengguna: 3, buku: 5, anggota: 5 });

    assert.equal(await prisma.pengguna.count(), 3);
    assert.equal(await prisma.buku.count(), 5);
    assert.equal(await prisma.anggota.count(), 5);

    const dosenDb = await prisma.pengguna.findUnique({ where: { email: "dosen@perpustakaan.test" } });
    assert.ok(dosenDb);
    assert.notEqual(dosenDb.passwordHash, PASSWORD_DEMO);
    assert.match(dosenDb.passwordHash, /^scrypt\$/);

    const loginDosen = await loginSebagai("dosen@perpustakaan.test");
    const loginStaf = await loginSebagai("staf@perpustakaan.test");
    const loginMhs = await loginSebagai("mahasiswa@perpustakaan.test");
    assert.ok(loginDosen.token);
    assert.ok(loginStaf.token);
    assert.ok(loginMhs.token);
  });

  it("validasi ISBN pada /buku: menerima ISBN-13 bertanda hubung, menolak ISBN tidak valid dan duplikat (409)", async () => {
    await jalankanSeed();
    const { token: tokenStaf } = await loginSebagai("staf@perpustakaan.test");

    const duplikat = await kirim(
      baseUrl,
      "/buku",
      jsonRequest(
        "POST",
        {
          isbn: "978-0-13-235088-4",
          judul: "Duplikat Clean Code",
          penulis: "Robert",
          tahun: 2008,
          stok: 2,
        },
        tokenStaf,
      ),
    );
    assert.equal(duplikat.status, 409);
    assert.equal(sebagaiObjek(duplikat.body).code, "CONFLICT");

    const invalidIsbn = await kirim(
      baseUrl,
      "/buku",
      jsonRequest(
        "POST",
        {
          isbn: "9780132350880",
          judul: "ISBN Salah",
          penulis: "Penulis",
          tahun: 2026,
          stok: 2,
        },
        tokenStaf,
      ),
    );
    assert.equal(invalidIsbn.status, 400);
    assert.equal(sebagaiObjek(invalidIsbn.body).code, "VALIDATION_ERROR");

    const baru = await kirim(
      baseUrl,
      "/buku",
      jsonRequest(
        "POST",
        {
          isbn: "978-0-13-595705-9",
          judul: "The Pragmatic Programmer",
          penulis: "David Thomas",
          tahun: 2019,
          stok: 3,
        },
        tokenStaf,
      ),
    );
    assert.equal(baru.status, 201);
    const dataBaru = (sebagaiObjek(baru.body).data ?? {}) as { isbn: string };
    assert.equal(dataBaru.isbn, "9780135957059");
  });

  it("peminjaman mengurangi stok atomik, menolak role mahasiswa & error input, serta rollback penuh jika detail gagal", async () => {
    await jalankanSeed();
    const { token: tokenStaf, id: idStaf } = await loginSebagai("staf@perpustakaan.test");
    const { token: tokenMhs } = await loginSebagai("mahasiswa@perpustakaan.test");

    const anggotaMhs = await prisma.anggota.findUnique({ where: { nim: "240160221001" } });
    const anggotaLain = await prisma.anggota.findUnique({ where: { nim: "240160221003" } });
    const buku1 = await prisma.buku.findUnique({ where: { isbn: "9780132350884" } });
    const buku2 = await prisma.buku.findUnique({ where: { isbn: "9780201633610" } });
    assert.ok(anggotaMhs && anggotaLain && buku1 && buku2);

    const tanpaAuth = await kirim(baseUrl, "/peminjaman");
    assert.equal(tanpaAuth.status, 401);

    const mhsBuat = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: anggotaMhs.id,
          tanggalJatuhTempo: "2026-12-28",
          detail: [{ bukuId: buku1.id, jumlah: 1 }],
        },
        tokenMhs,
      ),
    );
    assert.equal(mhsBuat.status, 403);

    const anggotaHilang = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: 99999,
          tanggalJatuhTempo: "2026-12-28",
          detail: [{ bukuId: buku1.id, jumlah: 1 }],
        },
        tokenStaf,
      ),
    );
    assert.equal(anggotaHilang.status, 404);

    // Rollback check: buku1 cukup (stok 5, minta 2), buku2 stok hanya 3 (minta 10 -> gagal 409).
    const rollbackRes = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: anggotaMhs.id,
          tanggalPinjam: "2026-12-14",
          tanggalJatuhTempo: "2026-12-21",
          detail: [
            { bukuId: buku1.id, jumlah: 2 },
            { bukuId: buku2.id, jumlah: 10 },
          ],
        },
        tokenStaf,
      ),
    );
    assert.equal(rollbackRes.status, 409);
    const buku1SetelahRollback = await prisma.buku.findUnique({ where: { id: buku1.id } });
    assert.equal(buku1SetelahRollback?.stok, 5);
    assert.equal(await prisma.peminjaman.count(), 0);

    // Transaksi sukses untuk mahasiswa demo dan anggota lain.
    const suksesMhs = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: anggotaMhs.id,
          tanggalPinjam: "2026-12-14",
          tanggalJatuhTempo: "2026-12-21",
          catatan: "Pinjam semester ganjil",
          detail: [
            { bukuId: buku1.id, jumlah: 2 },
            { bukuId: buku2.id, jumlah: 1 },
          ],
        },
        tokenStaf,
      ),
    );
    assert.equal(suksesMhs.status, 201);
    const dataPinjam = (sebagaiObjek(suksesMhs.body).data ?? {}) as {
      id: number;
      penggunaId: number;
      status: string;
    };
    assert.equal(dataPinjam.penggunaId, idStaf);
    assert.equal(dataPinjam.status, "DIPINJAM");
    assert.equal((await prisma.buku.findUnique({ where: { id: buku1.id } }))?.stok, 3);
    assert.equal((await prisma.buku.findUnique({ where: { id: buku2.id } }))?.stok, 2);

    const suksesLain = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: anggotaLain.id,
          tanggalPinjam: "2026-12-14",
          tanggalJatuhTempo: "2026-12-21",
          detail: [{ bukuId: buku1.id, jumlah: 1 }],
        },
        tokenStaf,
      ),
    );
    assert.equal(suksesLain.status, 201);
    const idPinjamLain = ((sebagaiObjek(suksesLain.body).data ?? {}) as { id: number }).id;

    // Dosen dan staf dapat melihat seluruh transaksi (baik milik mahasiswa maupun anggota lain).
    const { token: tokenDosen } = await loginSebagai("dosen@perpustakaan.test");
    const listStaf = await kirim(baseUrl, "/peminjaman", jsonRequest("GET", undefined, tokenStaf));
    assert.equal(listStaf.status, 200);
    assert.equal(sebagaiObjek(listStaf.body).total, 2);

    const listDosen = await kirim(baseUrl, "/peminjaman", jsonRequest("GET", undefined, tokenDosen));
    assert.equal(listDosen.status, 200);
    assert.equal(sebagaiObjek(listDosen.body).total, 2);

    const detailOlehDosen = await kirim(
      baseUrl,
      `/peminjaman/${dataPinjam.id}`,
      jsonRequest("GET", undefined, tokenDosen),
    );
    assert.equal(detailOlehDosen.status, 200);

    // Mahasiswa hanya melihat transaksi miliknya sendiri.
    const listMhs = await kirim(baseUrl, "/peminjaman", jsonRequest("GET", undefined, tokenMhs));
    assert.equal(listMhs.status, 200);
    assert.equal(sebagaiObjek(listMhs.body).total, 1);

    const aksesMilikSendiri = await kirim(
      baseUrl,
      `/peminjaman/${dataPinjam.id}`,
      jsonRequest("GET", undefined, tokenMhs),
    );
    assert.equal(aksesMilikSendiri.status, 200);

    const aksesMilikLain = await kirim(
      baseUrl,
      `/peminjaman/${idPinjamLain}`,
      jsonRequest("GET", undefined, tokenMhs),
    );
    assert.equal(aksesMilikLain.status, 403);

    // Buku yang punya histori peminjaman ditolak saat dihapus (409 CONFLICT).
    const hapusBukuDipinjam = await kirim(
      baseUrl,
      `/buku/${buku1.id}`,
      jsonRequest("DELETE", undefined, tokenStaf),
    );
    assert.equal(hapusBukuDipinjam.status, 409);
  });

  it("pengembalian sebagian dan penuh memulihkan stok atomik, menolak pengembalian ganda/berlebih, serta mencatat histori", async () => {
    await jalankanSeed();
    const { token: tokenDosen } = await loginSebagai("dosen@perpustakaan.test");
    const { token: tokenMhs } = await loginSebagai("mahasiswa@perpustakaan.test");

    const anggotaMhs = await prisma.anggota.findUnique({ where: { nim: "240160221001" } });
    const buku1 = await prisma.buku.findUnique({ where: { isbn: "9780132350884" } });
    const buku2 = await prisma.buku.findUnique({ where: { isbn: "9780201633610" } });
    assert.ok(anggotaMhs && buku1 && buku2);

    const buat = await kirim(
      baseUrl,
      "/peminjaman",
      jsonRequest(
        "POST",
        {
          anggotaId: anggotaMhs.id,
          tanggalPinjam: "2026-12-14",
          tanggalJatuhTempo: "2026-12-21",
          detail: [
            { bukuId: buku1.id, jumlah: 2 },
            { bukuId: buku2.id, jumlah: 1 },
          ],
        },
        tokenDosen,
      ),
    );
    assert.equal(buat.status, 201);
    const peminjamanId = ((sebagaiObjek(buat.body).data ?? {}) as { id: number }).id;

    // Mahasiswa tidak boleh memproses pengembalian.
    const mhsKembali = await kirim(
      baseUrl,
      `/peminjaman/${peminjamanId}/pengembalian`,
      jsonRequest("POST", {}, tokenMhs),
    );
    assert.equal(mhsKembali.status, 403);

    // Transaksi tidak ditemukan -> 404.
    const tidakAda = await kirim(
      baseUrl,
      "/peminjaman/99999/pengembalian",
      jsonRequest("POST", {}, tokenDosen),
    );
    assert.equal(tidakAda.status, 404);

    // Pengembalian melebihi jumlah pinjaman -> 409.
    const berlebih = await kirim(
      baseUrl,
      `/peminjaman/${peminjamanId}/pengembalian`,
      jsonRequest(
        "POST",
        {
          tanggalKembali: "2026-12-15",
          detail: [{ bukuId: buku1.id, jumlah: 3 }],
        },
        tokenDosen,
      ),
    );
    assert.equal(berlebih.status, 409);

    // Pengembalian sebagian (1 dari buku1).
    const sebagian = await kirim(
      baseUrl,
      `/peminjaman/${peminjamanId}/pengembalian`,
      jsonRequest(
        "POST",
        {
          tanggalKembali: "2026-12-15",
          catatan: "Kembali 1 eksemplar dulu",
          detail: [{ bukuId: buku1.id, jumlah: 1 }],
        },
        tokenDosen,
      ),
    );
    assert.equal(sebagian.status, 201);
    const dataSebagian = (sebagaiObjek(sebagian.body).data ?? {}) as {
      peminjaman: { status: string; tanggalSelesai: string | null };
    };
    assert.equal(dataSebagian.peminjaman.status, "SEBAGIAN_DIKEMBALIKAN");
    assert.equal(dataSebagian.peminjaman.tanggalSelesai, null);
    assert.equal((await prisma.buku.findUnique({ where: { id: buku1.id } }))?.stok, 4);

    // Pengembalian sisa seluruh buku (tanpa body detail -> lunasi semua sisa).
    const pelunasan = await kirim(
      baseUrl,
      `/peminjaman/${peminjamanId}/pengembalian`,
      jsonRequest("POST", { tanggalKembali: "2026-12-16" }, tokenDosen),
    );
    assert.equal(pelunasan.status, 201);
    const dataPelunasan = (sebagaiObjek(pelunasan.body).data ?? {}) as {
      peminjaman: { status: string; tanggalSelesai: string | null };
    };
    assert.equal(dataPelunasan.peminjaman.status, "SELESAI");
    assert.ok(dataPelunasan.peminjaman.tanggalSelesai);
    assert.equal((await prisma.buku.findUnique({ where: { id: buku1.id } }))?.stok, 5);
    assert.equal((await prisma.buku.findUnique({ where: { id: buku2.id } }))?.stok, 3);

    // Pengembalian ulang setelah SELESAI -> 409 CONFLICT, stok tidak bertambah ganda.
    const ulang = await kirim(
      baseUrl,
      `/peminjaman/${peminjamanId}/pengembalian`,
      jsonRequest("POST", { tanggalKembali: "2026-12-17" }, tokenDosen),
    );
    assert.equal(ulang.status, 409);
    assert.equal((await prisma.buku.findUnique({ where: { id: buku1.id } }))?.stok, 5);

    const histori = await kirim(baseUrl, "/pengembalian", jsonRequest("GET", undefined, tokenMhs));
    assert.equal(histori.status, 200);
    assert.equal(sebagaiObjek(histori.body).total, 2);
  });

  it("permintaan peminjaman bersamaan pada stok terbatas tidak pernah membuat stok menjadi negatif", async () => {
    await jalankanSeed();
    const { token: tokenStaf } = await loginSebagai("staf@perpustakaan.test");
    const anggota = await prisma.anggota.findUnique({ where: { nim: "240160221001" } });
    const bukuTerbatas = await prisma.buku.create({
      data: {
        isbn: "9780135957059",
        judul: "Buku Stok Satu",
        penulis: "Penulis Uji",
        tahun: 2024,
        stok: 1,
      },
    });
    assert.ok(anggota);

    const [r1, r2] = await Promise.all([
      kirim(
        baseUrl,
        "/peminjaman",
        jsonRequest(
          "POST",
          {
            anggotaId: anggota.id,
            tanggalPinjam: "2026-12-14",
            tanggalJatuhTempo: "2026-12-20",
            detail: [{ bukuId: bukuTerbatas.id, jumlah: 1 }],
          },
          tokenStaf,
        ),
      ),
      kirim(
        baseUrl,
        "/peminjaman",
        jsonRequest(
          "POST",
          {
            anggotaId: anggota.id,
            tanggalPinjam: "2026-12-14",
            tanggalJatuhTempo: "2026-12-20",
            detail: [{ bukuId: bukuTerbatas.id, jumlah: 1 }],
          },
          tokenStaf,
        ),
      ),
    ]);

    const statusSet = [r1.status, r2.status].sort((a, b) => a - b);
    assert.equal(statusSet[0], 201);
    assert.ok(statusSet[1] === 409 || statusSet[1] === 500);
    const stokAkhir = (await prisma.buku.findUnique({ where: { id: bukuTerbatas.id } }))?.stok ?? -1;
    assert.equal(stokAkhir, 0);
  });
});
