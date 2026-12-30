import { prisma } from "../config/client.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";

export interface MahasiswaFilter {
  prodi?: string;
  angkatan?: number;
}

export interface CreateMahasiswaDTO {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
}

export interface UpdateMahasiswaDTO {
  nama?: string;
  prodi?: string;
  angkatan?: number;
}

export const findAll = async (filter?: MahasiswaFilter) => {
  const where: { prodi?: string; angkatan?: number } = {};
  if (filter?.prodi) where.prodi = filter.prodi;
  if (filter?.angkatan !== undefined) where.angkatan = filter.angkatan;
  return prisma.mahasiswa.findMany({ where, orderBy: { nim: "asc" } });
};

export const findByNim = async (nim: string) => {
  const row = await prisma.mahasiswa.findUnique({ where: { nim } });
  if (!row) throw notFoundError(`Mahasiswa dengan NIM '${nim}' tidak ditemukan`);
  return row;
};

export const create = async (data: CreateMahasiswaDTO) => {
  try {
    return await prisma.mahasiswa.create({ data });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002") {
      throw conflictError(`NIM '${data.nim}' sudah terdaftar`);
    }
    throw err;
  }
};

export const update = async (nim: string, data: UpdateMahasiswaDTO) => {
  try {
    return await prisma.mahasiswa.update({ where: { nim }, data });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err) {
      const code = (err as { code?: string }).code;
      if (code === "P2025") throw notFoundError(`Mahasiswa dengan NIM '${nim}' tidak ditemukan`);
      if (code === "P2002") throw conflictError("NIM sudah terdaftar");
    }
    throw err;
  }
};

export const remove = async (nim: string) => {
  try {
    return await prisma.mahasiswa.delete({ where: { nim } });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2025") {
      throw notFoundError(`Mahasiswa dengan NIM '${nim}' tidak ditemukan`);
    }
    throw err;
  }
};
