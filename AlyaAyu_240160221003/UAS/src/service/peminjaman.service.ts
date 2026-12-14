import { randomBytes } from "node:crypto";
import { prisma } from "../../client.ts";
import {
  conflictError,
  forbiddenError,
  notFoundError,
  unauthorizedError,
  validationError,
} from "../errors/app-error.ts";
import type {
  CreatePeminjamanInput,
  FilterPeminjaman,
  PengembalianInput,
} from "../validation/peminjaman.validation.ts";

const SELECT_PENGGUNA_AMAN = {
  id: true,
  nama: true,
  email: true,
  role: true,
} as const;

const INCLUDE_PEMINJAMAN_LENGKAP = {
  anggota: true,
  pengguna: { select: SELECT_PENGGUNA_AMAN },
  detail: {
    include: {
      buku: true,
    },
    orderBy: { id: "asc" as const },
  },
  pengembalian: {
    include: {
      pengguna: { select: SELECT_PENGGUNA_AMAN },
      detail: { orderBy: { id: "asc" as const } },
    },
    orderBy: { id: "asc" as const },
  },
} as const;

const buatKodeTransaksi = (tanggal: Date): string => {
  const ymd = tanggal.toISOString().slice(0, 10).replace(/-/g, "");
  const acak = randomBytes(4).toString("hex").toUpperCase();
  return `PJM-${ymd}-${acak}`;
};

export const findAllPeminjaman = async (
  klaim: { sub: number; role: string },
  filter: FilterPeminjaman = {},
) => {
  const whereMahasiswa =
    klaim.role === "mahasiswa" ? { anggota: { penggunaId: klaim.sub } } : {};

  return prisma.peminjaman.findMany({
    where: {
      ...whereMahasiswa,
      ...(filter.status !== undefined ? { status: filter.status } : {}),
      ...(filter.anggotaId !== undefined ? { anggotaId: filter.anggotaId } : {}),
    },
    include: INCLUDE_PEMINJAMAN_LENGKAP,
    orderBy: { id: "desc" },
  });
};

export const findPeminjamanById = async (
  id: number,
  klaim: { sub: number; role: string },
) => {
  const peminjaman = await prisma.peminjaman.findUnique({
    where: { id },
    include: INCLUDE_PEMINJAMAN_LENGKAP,
  });

  if (!peminjaman) {
    throw notFoundError(`Transaksi peminjaman dengan ID '${id}' tidak ditemukan`);
  }

  if (klaim.role === "mahasiswa" && peminjaman.anggota.penggunaId !== klaim.sub) {
    throw forbiddenError("Anda tidak memiliki izin untuk mengakses transaksi peminjaman ini");
  }

  return peminjaman;
};

export const createPeminjaman = async (
  data: CreatePeminjamanInput,
  pencatatId: number,
) => {
  return prisma.$transaction(async (tx) => {
    const anggota = await tx.anggota.findUnique({ where: { id: data.anggotaId } });
    if (!anggota) {
      throw notFoundError(`Anggota dengan ID '${data.anggotaId}' tidak ditemukan`);
    }

    const pencatat = await tx.pengguna.findUnique({ where: { id: pencatatId } });
    if (!pencatat) {
      throw unauthorizedError("Akun pencatat transaksi tidak ditemukan");
    }

    const detailSiap: Array<{
      bukuId: number;
      judulBuku: string;
      isbnBuku: string;
      jumlah: number;
    }> = [];

    for (const item of data.detail) {
      const buku = await tx.buku.findUnique({ where: { id: item.bukuId } });
      if (!buku) {
        throw notFoundError(`Buku dengan ID '${item.bukuId}' tidak ditemukan`);
      }

      const terpotong = await tx.buku.updateMany({
        where: { id: item.bukuId, stok: { gte: item.jumlah } },
        data: { stok: { decrement: item.jumlah } },
      });

      if (terpotong.count !== 1) {
        throw conflictError(
          `Stok buku '${buku.judul}' tidak mencukupi (tersedia ${buku.stok}, diminta ${item.jumlah})`,
        );
      }

      detailSiap.push({
        bukuId: buku.id,
        judulBuku: buku.judul,
        isbnBuku: buku.isbn,
        jumlah: item.jumlah,
      });
    }

    return tx.peminjaman.create({
      data: {
        kodeTransaksi: buatKodeTransaksi(data.tanggalPinjam),
        anggotaId: anggota.id,
        penggunaId: pencatat.id,
        tanggalPinjam: data.tanggalPinjam,
        tanggalJatuhTempo: data.tanggalJatuhTempo,
        status: "DIPINJAM",
        ...(data.catatan !== undefined ? { catatan: data.catatan } : {}),
        detail: {
          create: detailSiap,
        },
      },
      include: INCLUDE_PEMINJAMAN_LENGKAP,
    });
  });
};

export const prosesPengembalian = async (
  peminjamanId: number,
  input: PengembalianInput,
  pencatatId: number,
) => {
  return prisma.$transaction(async (tx) => {
    const pencatat = await tx.pengguna.findUnique({ where: { id: pencatatId } });
    if (!pencatat) {
      throw unauthorizedError("Akun petugas pengembalian tidak ditemukan");
    }

    const peminjaman = await tx.peminjaman.findUnique({
      where: { id: peminjamanId },
      include: { detail: true },
    });

    if (!peminjaman) {
      throw notFoundError(`Transaksi peminjaman dengan ID '${peminjamanId}' tidak ditemukan`);
    }

    if (peminjaman.status === "SELESAI") {
      throw conflictError("Transaksi peminjaman sudah selesai dikembalikan");
    }

    if (input.tanggalKembali.getTime() < peminjaman.tanggalPinjam.getTime()) {
      throw validationError([
        "Field 'tanggalKembali' tidak boleh lebih awal dari 'tanggalPinjam'",
      ]);
    }

    const daftarTarget: Array<{
      detailId: number;
      bukuId: number;
      jumlahDikembalikanSaatIni: number;
      jumlahKembali: number;
    }> = [];

    if (input.detail === undefined) {
      for (const baris of peminjaman.detail) {
        const sisa = baris.jumlah - baris.jumlahDikembalikan;
        if (sisa > 0) {
          daftarTarget.push({
            detailId: baris.id,
            bukuId: baris.bukuId,
            jumlahDikembalikanSaatIni: baris.jumlahDikembalikan,
            jumlahKembali: sisa,
          });
        }
      }
      if (daftarTarget.length === 0) {
        throw conflictError("Seluruh buku pada transaksi ini sudah dikembalikan");
      }
    } else {
      const petaDetail = new Map(peminjaman.detail.map((baris) => [baris.bukuId, baris]));
      for (const item of input.detail) {
        const baris = petaDetail.get(item.bukuId);
        if (!baris) {
          throw validationError([
            `Buku dengan ID '${item.bukuId}' tidak terdaftar pada transaksi peminjaman ini`,
          ]);
        }
        const sisa = baris.jumlah - baris.jumlahDikembalikan;
        if (item.jumlah > sisa) {
          throw conflictError(
            `Jumlah pengembalian buku '${baris.judulBuku}' melebihi sisa pinjaman (${sisa})`,
          );
        }
        daftarTarget.push({
          detailId: baris.id,
          bukuId: baris.bukuId,
          jumlahDikembalikanSaatIni: baris.jumlahDikembalikan,
          jumlahKembali: item.jumlah,
        });
      }
    }

    for (const target of daftarTarget) {
      const terperbarui = await tx.detailPeminjaman.updateMany({
        where: {
          id: target.detailId,
          jumlahDikembalikan: target.jumlahDikembalikanSaatIni,
        },
        data: {
          jumlahDikembalikan: { increment: target.jumlahKembali },
        },
      });

      if (terperbarui.count !== 1) {
        throw conflictError("Data pengembalian berubah bersamaan, silakan ulangi permintaan");
      }

      await tx.buku.update({
        where: { id: target.bukuId },
        data: { stok: { increment: target.jumlahKembali } },
      });
    }

    const pengembalian = await tx.pengembalian.create({
      data: {
        peminjamanId: peminjaman.id,
        penggunaId: pencatat.id,
        tanggalKembali: input.tanggalKembali,
        ...(input.catatan !== undefined ? { catatan: input.catatan } : {}),
        detail: {
          create: daftarTarget.map((target) => ({
            detailPeminjamanId: target.detailId,
            bukuId: target.bukuId,
            jumlahDikembalikan: target.jumlahKembali,
          })),
        },
      },
      include: {
        pengguna: { select: SELECT_PENGGUNA_AMAN },
        detail: { orderBy: { id: "asc" } },
      },
    });

    const detailTerbaru = await tx.detailPeminjaman.findMany({
      where: { peminjamanId: peminjaman.id },
    });

    const semuaKembali = detailTerbaru.every((baris) => baris.jumlahDikembalikan >= baris.jumlah);
    const statusBaru = semuaKembali ? "SELESAI" : "SEBAGIAN_DIKEMBALIKAN";

    const peminjamanTerbaru = await tx.peminjaman.update({
      where: { id: peminjaman.id },
      data: {
        status: statusBaru,
        tanggalSelesai: semuaKembali ? input.tanggalKembali : null,
      },
      include: INCLUDE_PEMINJAMAN_LENGKAP,
    });

    return {
      pengembalian,
      peminjaman: peminjamanTerbaru,
    };
  });
};

export const findAllPengembalian = async (klaim: { sub: number; role: string }) => {
  const whereMahasiswa =
    klaim.role === "mahasiswa"
      ? { peminjaman: { anggota: { penggunaId: klaim.sub } } }
      : {};

  return prisma.pengembalian.findMany({
    where: whereMahasiswa,
    include: {
      pengguna: { select: SELECT_PENGGUNA_AMAN },
      peminjaman: {
        include: {
          anggota: true,
        },
      },
      detail: {
        include: {
          detailPeminjaman: true,
        },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "desc" },
  });
};
