import { prisma } from "../config/client.ts";
import { notFoundError } from "../errors/app-error.ts";

export interface MahasiswaDTO {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: number;
}

export const findAll = async (search?: string) => {
  const where: Record<string, unknown> = {};
  if (search && search.trim() !== "") {
    where.OR = [
      { nama: { contains: search.trim() } },
      { nim: { contains: search.trim() } },
      { prodi: { contains: search.trim() } },
    ];
  }

  return prisma.mahasiswa.findMany({
    where,
    orderBy: { id: "asc" },
  });
};

export const findById = async (id: number) => {
  const data = await prisma.mahasiswa.findUnique({ where: { id } });
  if (!data) {
    throw notFoundError(`Mahasiswa dengan ID ${id} tidak ditemukan`);
  }
  return data;
};

export const create = async (data: MahasiswaDTO) => {
  // Prisma P2002 (unique constraint nim) dipetakan otomatis di error-handler terpusat
  return prisma.mahasiswa.create({
    data: {
      nim: data.nim.trim(),
      nama: data.nama.trim(),
      prodi: data.prodi.trim(),
      angkatan: data.angkatan,
    },
  });
};

export const update = async (id: number, data: Partial<MahasiswaDTO>) => {
  const updateData: Partial<MahasiswaDTO> = {};
  if (data.nim !== undefined) updateData.nim = data.nim.trim();
  if (data.nama !== undefined) updateData.nama = data.nama.trim();
  if (data.prodi !== undefined) updateData.prodi = data.prodi.trim();
  if (data.angkatan !== undefined) updateData.angkatan = data.angkatan;

  // Prisma P2025 (tidak ada) dan P2002 (duplikat) dipetakan otomatis di error-handler
  return prisma.mahasiswa.update({
    where: { id },
    data: updateData,
  });
};

export const deleteById = async (id: number) => {
  // Prisma P2025 dipetakan otomatis menjadi 404 NOT_FOUND di error-handler
  return prisma.mahasiswa.delete({ where: { id } });
};

export const mahasiswaService = {
  findAll,
  findById,
  create,
  update,
  deleteById,
};

export default mahasiswaService;
