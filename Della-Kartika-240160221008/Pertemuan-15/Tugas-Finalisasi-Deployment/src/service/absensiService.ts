import { prisma } from "../config/client.ts";
import { AppError } from "../errors/AppError.ts";

export interface FilterAbsensiOptions {
  status?: string;
  search?: string;
}

export async function ambilSemuaAbsensi(filter: FilterAbsensiOptions = {}) {
  const rows = await prisma.absensi.findMany({
    where: filter.status ? { status: filter.status } : undefined,
    include: { anggota: true },
    orderBy: { tanggal: "desc" },
  });

  if (!filter.search) {
    return rows;
  }

  const keyword = filter.search.trim().toLowerCase();
  return rows.filter((item) => {
    const fields = [
      item.status,
      item.keterangan ?? "",
      item.anggota?.nama ?? "",
      item.anggota?.prodi ?? "",
      item.anggota?.nim ?? "",
    ];
    return fields.some((field) => field.toLowerCase().includes(keyword));
  });
}

export async function ambilAbsensiById(id: number) {
  const data = await prisma.absensi.findUnique({
    where: { id },
    include: { anggota: true },
  });

  if (!data) {
    throw AppError.notFound("Data absensi tidak ditemukan", { id });
  }

  return data;
}

export async function tambahAbsensi(data: {
  anggotaId: number;
  tanggal: Date;
  waktuMasuk?: string | null;
  status: string;
  keterangan?: string | null;
}) {
  return await prisma.absensi.create({
    data,
    include: { anggota: true },
  });
}

export async function ubahAbsensi(
  id: number,
  data: {
    anggotaId?: number;
    tanggal?: Date;
    waktuMasuk?: string | null;
    status?: string;
    keterangan?: string | null;
  }
) {
  return await prisma.absensi.update({
    where: { id },
    data,
    include: { anggota: true },
  });
}

export async function hapusAbsensi(id: number) {
  return await prisma.absensi.delete({
    where: { id },
  });
}
