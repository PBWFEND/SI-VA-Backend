import { Prisma } from "../../generated/prisma/client.ts";
import { getPrisma } from "../db.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type {
  CreateAnggotaInput,
  FilterAnggota,
  UpdateAnggotaInput,
} from "../validation/anggota.validation.ts";

export const findAllAnggota = async (filter: FilterAnggota) => {
  const where: Prisma.AnggotaWhereInput = {};

  if (filter.search !== undefined) {
    where.OR = [
      { nama: { contains: filter.search } },
      { nim: { contains: filter.search } },
      { id_anggota: { contains: filter.search } },
    ];
  }

  if (filter.jabatan !== undefined) {
    where.jabatan = { contains: filter.jabatan };
  }

  const skip = (filter.page - 1) * filter.limit;
  const prisma = getPrisma();

  const [items, total] = await Promise.all([
    prisma.anggota.findMany({
      where,
      include: {
        _count: {
          select: { absensi: true },
        },
      },
      orderBy: { nama: "asc" },
      skip,
      take: filter.limit,
    }),
    prisma.anggota.count({ where }),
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

export const findAnggotaById = async (id: string) => {
  const anggota = await getPrisma().anggota.findUnique({
    where: { id_anggota: id },
    include: {
      absensi: {
        orderBy: { tanggal: "desc" },
      },
    },
  });

  if (anggota === null) {
    throw notFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
  }

  return anggota;
};

export const createAnggota = async (data: CreateAnggotaInput) => {
  try {
    return await getPrisma().anggota.create({
      data: {
        id_anggota: data.id_anggota,
        nama: data.nama,
        nim: data.nim,
        jabatan: data.jabatan,
      },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw conflictError("ID anggota atau NIM sudah terdaftar");
    }
    throw error;
  }
};

export const updateAnggota = async (id: string, data: UpdateAnggotaInput) => {
  try {
    return await getPrisma().anggota.update({
      where: { id_anggota: id },
      data,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw notFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
      }
      if (error.code === "P2002") {
        throw conflictError("NIM sudah digunakan anggota lain");
      }
    }
    throw error;
  }
};

export const deleteAnggota = async (id: string) => {
  try {
    return await getPrisma().anggota.delete({
      where: { id_anggota: id },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw notFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
      }
      if (error.code === "P2003") {
        throw conflictError("Anggota tidak dapat dihapus karena masih memiliki data absensi");
      }
    }
    throw error;
  }
};
