import "dotenv/config";
import { fileURLToPath } from "node:url";
import { prisma } from "../client.ts";
import { hashPassword } from "../src/service/auth.service.ts";

export const PASSWORD_DEMO = "PerpustakaanDemo123!";

export const DATA_PENGGUNA_DEMO = [
  { nama: "Dosen Demo", email: "dosen@perpustakaan.test", role: "dosen" },
  { nama: "Staf Demo", email: "staf@perpustakaan.test", role: "staf" },
  { nama: "Mahasiswa Demo", email: "mahasiswa@perpustakaan.test", role: "mahasiswa" },
] as const;

export const DATA_BUKU_AWAL = [
  {
    isbn: "9780132350884",
    judul: "Clean Code",
    penulis: "Robert C. Martin",
    tahun: 2008,
    stok: 5,
  },
  {
    isbn: "9780134685991",
    judul: "Effective Java",
    penulis: "Joshua Bloch",
    tahun: 2018,
    stok: 4,
  },
  {
    isbn: "9780201633610",
    judul: "Design Patterns",
    penulis: "Erich Gamma dkk.",
    tahun: 1994,
    stok: 3,
  },
  {
    isbn: "9781449373320",
    judul: "Designing Data-Intensive Applications",
    penulis: "Martin Kleppmann",
    tahun: 2017,
    stok: 6,
  },
  {
    isbn: "9780321125217",
    judul: "Domain-Driven Design",
    penulis: "Eric Evans",
    tahun: 2003,
    stok: 4,
  },
] as const;

export const DATA_ANGGOTA_AWAL = [
  { nama: "Mahasiswa Demo", nim: "240160221001", jurusan: "Sistem Informasi", terhubungMahasiswaDemo: true },
  { nama: "Muhammad Zaky", nim: "240160221002", jurusan: "Sistem Informasi", terhubungMahasiswaDemo: false },
  { nama: "Alya Ayu Meysha", nim: "240160221003", jurusan: "Sistem Informasi", terhubungMahasiswaDemo: false },
  { nama: "Sandika Yusuf Permana", nim: "240160221004", jurusan: "Sistem Informasi", terhubungMahasiswaDemo: false },
  { nama: "Imam Abdillah Aulia", nim: "240160221005", jurusan: "Sistem Informasi", terhubungMahasiswaDemo: false },
] as const;

export type HasilSeed = {
  pengguna: number;
  buku: number;
  anggota: number;
};

/** Mengisi akun demo, buku awal, dan anggota secara idempotent ke database aktif. */
export const jalankanSeed = async (): Promise<HasilSeed> => {
  const passwordHash = await hashPassword(PASSWORD_DEMO);
  let idMahasiswaDemo: number | undefined;

  for (const akun of DATA_PENGGUNA_DEMO) {
    const pengguna = await prisma.pengguna.upsert({
      where: { email: akun.email },
      update: { nama: akun.nama, role: akun.role, passwordHash },
      create: { nama: akun.nama, email: akun.email, role: akun.role, passwordHash },
    });
    if (akun.email === "mahasiswa@perpustakaan.test") {
      idMahasiswaDemo = pengguna.id;
    }
  }

  for (const buku of DATA_BUKU_AWAL) {
    await prisma.buku.upsert({
      where: { isbn: buku.isbn },
      update: { judul: buku.judul, penulis: buku.penulis, tahun: buku.tahun, stok: buku.stok },
      create: { isbn: buku.isbn, judul: buku.judul, penulis: buku.penulis, tahun: buku.tahun, stok: buku.stok },
    });
  }

  for (const anggota of DATA_ANGGOTA_AWAL) {
    const penggunaId = anggota.terhubungMahasiswaDemo ? (idMahasiswaDemo ?? null) : null;
    await prisma.anggota.upsert({
      where: { nim: anggota.nim },
      update: { nama: anggota.nama, jurusan: anggota.jurusan, penggunaId },
      create: { nama: anggota.nama, nim: anggota.nim, jurusan: anggota.jurusan, penggunaId },
    });
  }

  return {
    pengguna: DATA_PENGGUNA_DEMO.length,
    buku: DATA_BUKU_AWAL.length,
    anggota: DATA_ANGGOTA_AWAL.length,
  };
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const hasil = await jalankanSeed();
    process.stdout.write(`${JSON.stringify({ status: "seed_ready", ...hasil })}\n`);
  } catch (error) {
    process.stderr.write(
      `${JSON.stringify({ status: "seed_error", pesan: error instanceof Error ? error.message : String(error) })}\n`,
    );
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
