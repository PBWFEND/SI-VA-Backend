import "dotenv/config";
import { randomBytes } from "node:crypto";
import { buatPrismaClient } from "../src/db.ts";
import { hashPassword } from "../src/service/auth.service.ts";

const databaseUrl = process.env.DATABASE_URL?.trim() || "file:./prisma/dev.db";
const prisma = buatPrismaClient(databaseUrl);

const resolveSeedPassword = (envName: string): string => {
  const fromEnv = process.env[envName]?.trim();
  if (fromEnv && fromEnv.length >= 8) return fromEnv;
  // Gunakan password acak sementara jika tidak disetel di environment (tidak ada password hardcoded di repo).
  const generated = randomBytes(12).toString("base64url");
  console.log(`[seed] ${envName} tidak disetel, menggunakan password acak sementara: ${generated}`);
  return generated;
};

async function main() {
  const adminPassword = resolveSeedPassword("SEED_ADMIN_PASSWORD");
  const pengurusPassword = resolveSeedPassword("SEED_PENGURUS_PASSWORD");
  const stafPassword = resolveSeedPassword("SEED_STAF_PASSWORD");
  const anggotaPassword = resolveSeedPassword("SEED_ANGGOTA_PASSWORD");

  const [adminHash, pengurusHash, stafHash, anggotaHash] = await Promise.all([
    hashPassword(adminPassword),
    hashPassword(pengurusPassword),
    hashPassword(stafPassword),
    hashPassword(anggotaPassword),
  ]);

  await prisma.pengguna.upsert({
    where: { email: "admin@organisasi.test" },
    update: { nama: "Admin Organisasi", role: "admin" },
    create: {
      nama: "Admin Organisasi",
      email: "admin@organisasi.test",
      nim: "240160221000",
      passwordHash: adminHash,
      role: "admin",
    },
  });

  const pengurus = await prisma.pengguna.upsert({
    where: { email: "pengurus@organisasi.test" },
    update: { nama: "Pengurus Absensi", role: "pengurus" },
    create: {
      nama: "Pengurus Absensi",
      email: "pengurus@organisasi.test",
      nim: "240160221001",
      passwordHash: pengurusHash,
      role: "pengurus",
    },
  });

  await prisma.pengguna.upsert({
    where: { email: "staf@organisasi.test" },
    update: { nama: "Staf Absensi", role: "staf" },
    create: {
      nama: "Staf Absensi",
      email: "staf@organisasi.test",
      nim: "240160221003",
      passwordHash: stafHash,
      role: "staf",
    },
  });

  await prisma.pengguna.upsert({
    where: { email: "anggota@organisasi.test" },
    update: { nama: "Anggota Contoh", role: "anggota" },
    create: {
      nama: "Anggota Contoh",
      email: "anggota@organisasi.test",
      nim: "240160221002",
      passwordHash: anggotaHash,
      role: "anggota",
    },
  });

  const anggotaSeed = [
    { id_anggota: "AGT001", nim: "240160221018", nama: "Khoirunnisa Sholeha", jabatan: "Sekretaris" },
    { id_anggota: "AGT002", nim: "240160221031", nama: "Della Kartika", jabatan: "Ketua" },
    { id_anggota: "AGT003", nim: "240160221032", nama: "Rico Muhammad", jabatan: "Bendahara" },
  ];

  for (const agt of anggotaSeed) {
    await prisma.anggota.upsert({
      where: { id_anggota: agt.id_anggota },
      update: { nama: agt.nama, nim: agt.nim, jabatan: agt.jabatan },
      create: agt,
    });
  }

  const absensiSeed = [
    {
      id_absensi: "ABS001",
      id_anggota: "AGT001",
      kegiatan: "Rapat Pembahasan LDKM",
      tanggal: "2026-12-10",
      status: "Hadir",
      keterangan: "Tepat waktu",
      dicatatOlehId: pengurus.id,
    },
    {
      id_absensi: "ABS002",
      id_anggota: "AGT002",
      kegiatan: "Rapat Pembahasan LDKM",
      tanggal: "2026-12-10",
      status: "Hadir",
      keterangan: "Memimpin rapat",
      dicatatOlehId: pengurus.id,
    },
    {
      id_absensi: "ABS003",
      id_anggota: "AGT003",
      kegiatan: "Rapat Pembahasan LDKM",
      tanggal: "2026-12-10",
      status: "Izin",
      keterangan: "Ada tugas kuliah pengganti",
      dicatatOlehId: pengurus.id,
    },
  ];

  for (const abs of absensiSeed) {
    await prisma.absensi.upsert({
      where: { id_absensi: abs.id_absensi },
      update: {
        id_anggota: abs.id_anggota,
        kegiatan: abs.kegiatan,
        tanggal: abs.tanggal,
        status: abs.status,
        keterangan: abs.keterangan,
      },
      create: abs,
    });
  }

  console.log("[seed] Data awal berhasil disiapkan (idempotent).");
}

main()
  .catch((error) => {
    console.error("[seed] Gagal:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
