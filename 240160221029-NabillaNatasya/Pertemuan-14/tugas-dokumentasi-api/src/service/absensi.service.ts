/**
 * Pertemuan 12 — Service Absensi terintegrasi dengan AppError terpusat.
 */

import { prisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";

export interface AbsensiFilter {
  status?: string;
  nim?: string;
  tanggal?: string;
}

export interface CreateAbsensiDTO {
  nim: string;
  nama: string;
  tanggal: Date;
  status: string;
  keterangan?: string | null;
}

export interface UpdateAbsensiDTO {
  nim?: string;
  nama?: string;
  tanggal?: Date;
  status?: string;
  keterangan?: string | null;
}

export const findAll = async (filters?: AbsensiFilter) => {
  const where: { status?: string; nim?: string; tanggal?: { gte?: Date; lte?: Date } } = {};

  if (filters?.status !== undefined && filters.status.trim() !== "") {
    where.status = filters.status.trim();
  }

  if (filters?.nim !== undefined && filters.nim.trim() !== "") {
    where.nim = filters.nim.trim();
  }

  if (filters?.tanggal !== undefined && filters.tanggal.trim() !== "") {
    const parsedDate = new Date(filters.tanggal);
    if (!isNaN(parsedDate.getTime())) {
      const startDate = new Date(parsedDate);
      startDate.setUTCHours(0, 0, 0, 0);
      const endDate = new Date(parsedDate);
      endDate.setUTCHours(23, 59, 59, 999);
      where.tanggal = { gte: startDate, lte: endDate };
    }
  }

  return await prisma.absensi.findMany({
    where,
    orderBy: { id: "desc" },
  });
};

export const findById = async (id: number) => {
  const absensi = await prisma.absensi.findUnique({
    where: { id },
  });

  if (!absensi) {
    throw notFoundError(`Data absensi dengan ID ${id} tidak ditemukan`);
  }

  return absensi;
};

export const create = async (data: CreateAbsensiDTO) => {
  return await prisma.absensi.create({
    data: {
      nim: data.nim.trim(),
      nama: data.nama.trim(),
      tanggal: data.tanggal,
      status: data.status.trim(),
      keterangan: data.keterangan !== undefined && data.keterangan !== null ? data.keterangan.trim() : null,
    },
  });
};

export const update = async (id: number, data: UpdateAbsensiDTO) => {
  await findById(id);

  const updateData: {
    nim?: string;
    nama?: string;
    tanggal?: Date;
    status?: string;
    keterangan?: string | null;
  } = {};

  if (data.nim !== undefined) updateData.nim = data.nim.trim();
  if (data.nama !== undefined) updateData.nama = data.nama.trim();
  if (data.tanggal !== undefined) updateData.tanggal = data.tanggal;
  if (data.status !== undefined) updateData.status = data.status.trim();
  if (data.keterangan !== undefined) {
    updateData.keterangan = data.keterangan !== null ? data.keterangan.trim() : null;
  }

  return await prisma.absensi.update({
    where: { id },
    data: updateData,
  });
};

export const deleteById = async (id: number) => {
  await findById(id);

  return await prisma.absensi.delete({
    where: { id },
  });
};

export const absensiService = {
  findAll,
  findById,
  create,
  update,
  deleteById,
};

export default absensiService;
