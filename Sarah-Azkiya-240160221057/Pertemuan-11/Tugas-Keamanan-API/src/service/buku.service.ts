import { prisma } from "../../client.ts";

export class NotFoundError extends Error {
  readonly statusCode = 404;
  constructor(message = "Resource tidak ditemukan") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends Error {
  readonly statusCode = 409;
  constructor(message = "Data sudah terdaftar") {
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

export interface FilterBuku {
  penulis?: string;
  judul?: string;
  tahun?: number;
  minStok?: number;
}

/**
 * Seluruh query Prisma bersifat terparameterisasi sehingga bebas SQL Injection.
 */
export const bukuService = {
  async findAll(filter: FilterBuku = {}) {
    const where: Record<string, unknown> = {};
    if (filter.penulis !== undefined) {
      where.penulis = { contains: filter.penulis };
    }
    if (filter.judul !== undefined) {
      where.judul = { contains: filter.judul };
    }
    if (filter.tahun !== undefined) {
      where.tahun = filter.tahun;
    }
    if (filter.minStok !== undefined) {
      where.stok = { gte: filter.minStok };
    }

    return await prisma.buku.findMany({
      where,
      orderBy: { id: "asc" },
    });
  },

  async findById(id: number) {
    const buku = await prisma.buku.findUnique({ where: { id } });
    if (!buku) {
      throw new NotFoundError(`Buku dengan ID ${id} tidak ditemukan`);
    }
    return buku;
  },

  async create(data: CreateBukuDTO) {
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
        throw new ConflictError("Buku dengan judul dan penulis tersebut sudah ada");
      }
      throw error;
    }
  },

  async update(id: number, data: UpdateBukuDTO) {
    try {
      return await prisma.buku.update({
        where: { id },
        data,
      });
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error) {
        const code = (error as { code: string }).code;
        if (code === "P2025") {
          throw new NotFoundError(`Buku dengan ID ${id} tidak ditemukan`);
        }
        if (code === "P2002") {
          throw new ConflictError("Buku dengan judul dan penulis tersebut sudah ada");
        }
      }
      throw error;
    }
  },

  async delete(id: number) {
    try {
      return await prisma.buku.delete({ where: { id } });
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: string }).code === "P2025"
      ) {
        throw new NotFoundError(`Buku dengan ID ${id} tidak ditemukan`);
      }
      throw error;
    }
  },
};
