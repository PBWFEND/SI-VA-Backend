import { getPrisma } from "../../client.ts";
import { ConflictError, NotFoundError } from "./absensi.service.ts";

export interface CreateAnggotaDTO {
  id_anggota: string;
  nama: string;
  nim: string;
  jabatan: string;
}

export interface UpdateAnggotaDTO {
  nama?: string;
  nim?: string;
  jabatan?: string;
}

export const findAll = async () => {
  return await getPrisma().anggota.findMany({
    include: {
      absensi: true,
    },
    orderBy: {
      nama: "asc",
    },
  });
};

export const findById = async (id: string) => {
  const anggota = await getPrisma().anggota.findUnique({
    where: {
      id_anggota: id,
    },
    include: {
      absensi: true,
    },
  });

  if (!anggota) {
    throw new NotFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
  }

  return anggota;
};

export const create = async (data: CreateAnggotaDTO) => {
  try {
    return await getPrisma().anggota.create({
      data: {
        id_anggota: data.id_anggota.trim(),
        nama: data.nama.trim(),
        nim: data.nim.trim(),
        jabatan: data.jabatan.trim(),
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new ConflictError("ID anggota atau NIM sudah terdaftar");
    }

    throw error;
  }
};

export const update = async (id: string, data: UpdateAnggotaDTO) => {
  const updateData: UpdateAnggotaDTO = {};

  if (data.nama !== undefined) updateData.nama = data.nama.trim();
  if (data.nim !== undefined) updateData.nim = data.nim.trim();
  if (data.jabatan !== undefined) updateData.jabatan = data.jabatan.trim();

  try {
    return await getPrisma().anggota.update({
      where: {
        id_anggota: id,
      },
      data: updateData,
    });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error) {
      const prismaError = error as { code: string };

      if (prismaError.code === "P2025") {
        throw new NotFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
      }

      if (prismaError.code === "P2002") {
        throw new ConflictError("NIM sudah digunakan anggota lain");
      }
    }

    throw error;
  }
};

export const deleteAnggota = async (id: string) => {
  try {
    return await getPrisma().anggota.delete({
      where: {
        id_anggota: id,
      },
    });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error) {
      const prismaError = error as { code: string };

      if (prismaError.code === "P2025") {
        throw new NotFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
      }

      if (prismaError.code === "P2003") {
        throw new ConflictError("Anggota tidak dapat dihapus karena masih memiliki data absensi");
      }
    }

    throw error;
  }
};

export { deleteAnggota as delete };

export const anggotaService = {
  findAll,
  findById,
  create,
  update,
  delete: deleteAnggota,
};

export default anggotaService;
