import { Prisma } from "../../generated/prisma/client.ts";
import { getPrisma } from "../db.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { RolePengguna } from "../validation/auth.validation.ts";
import type { PenggunaPublik } from "./auth.service.ts";

const PUBLIC_USER_SELECT = {
  id: true,
  nama: true,
  email: true,
  nim: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const findAllPengguna = async (): Promise<PenggunaPublik[]> => {
  const users = await getPrisma().pengguna.findMany({
    select: PUBLIC_USER_SELECT,
    orderBy: { id: "asc" },
  });
  return users as PenggunaPublik[];
};

export const updateRolePengguna = async (
  id: number,
  role: RolePengguna,
): Promise<PenggunaPublik> => {
  try {
    const updated = await getPrisma().pengguna.update({
      where: { id },
      data: { role },
      select: PUBLIC_USER_SELECT,
    });
    return updated as PenggunaPublik;
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw notFoundError(`Pengguna dengan ID ${id} tidak ditemukan`);
    }
    throw error;
  }
};
