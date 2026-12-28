import { prisma } from "../../client.ts";
import { notFoundError } from "../errors/app-error.ts";

export type DataMenuBaru = { nama: string; kategori: string; harga: number; stok: number };

export const daftarMenu = async (minStok?: number) =>
  prisma.menu.findMany({
    where: minStok !== undefined ? { stok: { gte: minStok } } : undefined,
    orderBy: { id: "asc" },
  });

export const ambilMenu = async (id: number) => {
  const menu = await prisma.menu.findUnique({ where: { id } });
  if (!menu) throw notFoundError(`Menu dengan id ${id} tidak ditemukan`);
  return menu;
};

export const tambahMenu = async (data: DataMenuBaru) => prisma.menu.create({ data });
export const perbaruiMenu = async (id: number, data: Partial<DataMenuBaru>) => prisma.menu.update({ where: { id }, data });
export const hapusMenu = async (id: number) => prisma.menu.delete({ where: { id } });
