import { Prisma } from "../../generated/prisma/client.ts";
import { getPrisma } from "../db.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type {
  CreateAbsensiInput,
  FilterAbsensi,
  UpdateAbsensiInput,
} from "../validation/absensi.validation.ts";

const ABSENSI_INCLUDE = {
  anggota: {
    select: {
      id_anggota: true,
      nim: true,
      nama: true,
      jabatan: true,
    },
  },
} as const;

export const findAllAbsensi = async (filter: FilterAbsensi) => {
  const where: Prisma.AbsensiWhereInput = {};

  if (filter.status !== undefined) {
    where.status = filter.status;
  }

  if (filter.kegiatan !== undefined) {
    where.kegiatan = { contains: filter.kegiatan };
  }

  if (filter.id_anggota !== undefined) {
    where.id_anggota = filter.id_anggota;
  }

  if (filter.tanggal !== undefined) {
    where.tanggal = filter.tanggal;
  }

  const skip = (filter.page - 1) * filter.limit;
  const prisma = getPrisma();

  const [items, total] = await Promise.all([
    prisma.absensi.findMany({
      where,
      include: ABSENSI_INCLUDE,
      orderBy: [{ tanggal: "desc" }, { id_absensi: "asc" }],
      skip,
      take: filter.limit,
    }),
    prisma.absensi.count({ where }),
  ]);

  return {
    items,
    meta: {
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: Math.ceil(total / filter.limit),
    },
  };
};

export const findAbsensiById = async (id: string) => {
  const absensi = await getPrisma().absensi.findUnique({
    where: { id_absensi: id },
    include: ABSENSI_INCLUDE,
  });

  if (absensi === null) {
    throw notFoundError(`Data absensi dengan ID '${id}' tidak ditemukan`);
  }

  return absensi;
};

export const getRekapAbsensi = async (idAnggota?: string) => {
  const prisma = getPrisma();
  const where: Prisma.AbsensiWhereInput = idAnggota !== undefined ? { id_anggota: idAnggota } : {};

  if (idAnggota !== undefined) {
    const anggota = await prisma.anggota.findUnique({ where: { id_anggota: idAnggota } });
    if (anggota === null) {
      throw notFoundError(`Anggota dengan ID '${idAnggota}' tidak ditemukan`);
    }
  }

  const records = await prisma.absensi.findMany({
    where,
    select: { status: true },
  });

  let hadir = 0;
  let izin = 0;
  let sakit = 0;
  for (const r of records) {
    if (r.status === "Hadir") hadir += 1;
    else if (r.status === "Izin") izin += 1;
    else if (r.status === "Sakit") sakit += 1;
  }

  const total = records.length;
  const persentaseHadir = total === 0 ? 0 : Math.round((hadir / total) * 10000) / 100;

  return {
    ...(idAnggota !== undefined ? { id_anggota: idAnggota } : {}),
    total,
    hadir,
    izin,
    sakit,
    persentaseHadir,
  };
};

export const createAbsensi = async (data: CreateAbsensiInput, dicatatOlehId?: number) => {
  const prisma = getPrisma();
  const anggota = await prisma.anggota.findUnique({ where: { id_anggota: data.id_anggota } });
  if (anggota === null) {
    throw notFoundError(`Anggota dengan ID '${data.id_anggota}' tidak ditemukan`);
  }

  try {
    return await prisma.absensi.create({
      data: {
        id_absensi: data.id_absensi,
        id_anggota: data.id_anggota,
        kegiatan: data.kegiatan,
        tanggal: data.tanggal,
        status: data.status,
        keterangan: data.keterangan ?? null,
        dicatatOlehId: dicatatOlehId ?? null,
      },
      include: ABSENSI_INCLUDE,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        throw conflictError(`ID absensi '${data.id_absensi}' sudah terdaftar`);
      }
      if (error.code === "P2003") {
        throw notFoundError(`Anggota dengan ID '${data.id_anggota}' tidak ditemukan`);
      }
    }
    throw error;
  }
};

export const updateAbsensi = async (id: string, data: UpdateAbsensiInput) => {
  const prisma = getPrisma();
  if (data.id_anggota !== undefined) {
    const anggota = await prisma.anggota.findUnique({ where: { id_anggota: data.id_anggota } });
    if (anggota === null) {
      throw notFoundError(`Anggota dengan ID '${data.id_anggota}' tidak ditemukan`);
    }
  }

  try {
    return await prisma.absensi.update({
      where: { id_absensi: id },
      data,
      include: ABSENSI_INCLUDE,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw notFoundError(`Data absensi dengan ID '${id}' tidak ditemukan`);
      }
      if (error.code === "P2003") {
        throw notFoundError("Anggota yang dipilih tidak ditemukan");
      }
    }
    throw error;
  }
};

export const deleteAbsensi = async (id: string) => {
  try {
    return await getPrisma().absensi.delete({
      where: { id_absensi: id },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw notFoundError(`Data absensi dengan ID '${id}' tidak ditemukan`);
    }
    throw error;
  }
};
