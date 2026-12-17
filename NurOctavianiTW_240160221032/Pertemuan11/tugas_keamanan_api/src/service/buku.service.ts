import { prisma } from "../../client.ts";

export class NotFoundError extends Error {
  readonly statusCode: number = 404;
  readonly code: string = "NOT_FOUND";

  constructor(message: string = "Data buku tidak ditemukan") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends Error {
  readonly statusCode: number = 409;
  readonly code: string = "CONFLICT";

  constructor(message: string = "Data sudah terdaftar") {
    super(message);
    this.name = "ConflictError";
  }
}

export interface CreateBukuDTO {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}

export interface UpdateBukuDTO {
  judul?: string;
  penulis?: string;
  tahun?: number;
  stok?: number;
}

export interface FilterBukuDTO {
  judul?: string;
  minStok?: number;
}

export const findAll = async (filter: FilterBukuDTO = {}) => {
  // Seluruh filter dikirim sebagai parameter terikat ke Prisma ORM (aman dari SQL injection).
  return await prisma.buku.findMany({
    where: {
      ...(filter.judul ? { judul: { contains: filter.judul } } : {}),
      ...(filter.minStok !== undefined ? { stok: { gte: filter.minStok } } : {}),
    },
    orderBy: { judul: "asc" },
  });
};

export const findById = async (id: number) => {
  const buku = await prisma.buku.findUnique({ where: { id } });
  if (!buku) {
    throw new NotFoundError(`Data buku dengan ID '${id}' tidak ditemukan`);
  }
  return buku;
};

export const create = async (data: CreateBukuDTO) => {
  try {
    return await prisma.buku.create({
      data: {
        judul: data.judul.trim(),
        penulis: data.penulis.trim(),
        tahun: data.tahun,
        stok: data.stok,
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new ConflictError("Data buku sudah terdaftar");
    }
    throw error;
  }
};

export const update = async (id: number, data: UpdateBukuDTO) => {
  const updateData: UpdateBukuDTO = {};
  if (data.judul !== undefined) updateData.judul = data.judul.trim();
  if (data.penulis !== undefined) updateData.penulis = data.penulis.trim();
  if (data.tahun !== undefined) updateData.tahun = data.tahun;
  if (data.stok !== undefined) updateData.stok = data.stok;

  try {
    return await prisma.buku.update({ where: { id }, data: updateData });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      throw new NotFoundError(`Data buku dengan ID '${id}' tidak ditemukan`);
    }
    throw error;
  }
};

export const deleteBuku = async (id: number) => {
  try {
    return await prisma.buku.delete({ where: { id } });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      throw new NotFoundError(`Data buku dengan ID '${id}' tidak ditemukan`);
    }
    throw error;
  }
};

export { deleteBuku as delete };

export const bukuService = {
  findAll,
  findById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuService;
