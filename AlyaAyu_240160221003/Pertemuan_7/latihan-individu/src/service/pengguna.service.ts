import { prisma } from "../../client.ts";

export interface CreatePenggunaData {
  nim: string;
  nama: string;
  email: string;
  role?: string;
}

/**
 * Mengambil daftar pengguna dengan filter opsional berdasarkan nim.
 */
export const ambilDaftarPengguna = async (nim?: string) => {
  return prisma.pengguna.findMany({
    where: {
      ...(nim !== undefined && { nim }),
    },
    orderBy: { nim: "asc" },
  });
};

/**
 * Mengambil satu pengguna berdasarkan nim.
 */
export const ambilPenggunaByNim = async (nim: string) => {
  return prisma.pengguna.findUnique({
    where: { nim },
  });
};

/**
 * Membuat pengguna baru di database.
 */
export const buatPengguna = async (data: CreatePenggunaData) => {
  return prisma.pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      ...(data.role !== undefined && { role: data.role }),
    },
  });
};

/**
 * Menghapus pengguna berdasarkan nim.
 */
export const hapusPenggunaByNim = async (nim: string) => {
  return prisma.pengguna.delete({
    where: { nim },
  });
};
