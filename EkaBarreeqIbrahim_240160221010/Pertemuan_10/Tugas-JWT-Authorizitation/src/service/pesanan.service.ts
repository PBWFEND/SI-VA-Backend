/**
 * UTS Mini Project — Service Layer: Pesanan (relasi 1:N ke Menu)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import { prisma } from "../../client.ts";

export type DataPesanan = {
  menuId: number;
  namaPemesan: string;
  jumlah: number;
};

export const ambilDaftarPesanan = async (status?: string) => {
  return prisma.pesanan.findMany({
    where: {
      ...(status !== undefined && { status }),
    },
    include: {
      menu: { select: { id: true, nama: true, kategori: true, harga: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const ambilPesanan = async (id: number) => {
  return prisma.pesanan.findUnique({
    where: { id },
    include: {
      menu: { select: { id: true, nama: true, kategori: true, harga: true } },
    },
  });
};

export const buatPesanan = async (data: DataPesanan) => {
  return prisma.$transaction(async (tx) => {
    const menu = await tx.menu.findUnique({ where: { id: data.menuId } });
    if (!menu) return { error: "MENU_NOT_FOUND" as const };
    if (!menu.tersedia || menu.stok < data.jumlah) return { error: "OUT_OF_STOCK" as const, stok: menu.stok };

    const totalHarga = menu.harga * data.jumlah;
    const sisaStok = menu.stok - data.jumlah;

    await tx.menu.update({
      where: { id: menu.id },
      data: { stok: sisaStok, tersedia: sisaStok > 0 },
    });

    const pesanan = await tx.pesanan.create({
      data: {
        menuId: menu.id,
        namaPemesan: data.namaPemesan,
        jumlah: data.jumlah,
        totalHarga,
      },
      include: {
        menu: { select: { id: true, nama: true, harga: true } },
      },
    });

    return { pesanan };
  });
};

export const perbaruiStatusPesanan = async (id: number, status: string) => {
  return prisma.pesanan.update({
    where: { id },
    data: { status },
    include: {
      menu: { select: { id: true, nama: true, harga: true } },
    },
  });
};

export const hapusPesanan = async (id: number) => {
  return prisma.pesanan.delete({ where: { id } });
};