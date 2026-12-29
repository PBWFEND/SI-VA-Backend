import { prisma } from "../config/prisma.ts";
import { conflictError, forbiddenError, notFoundError, validationError } from "../errors/app-error.ts";
import type {
  CreateAbsensiDTO,
  CreateSesiDTO,
  StatusAbsensi,
  StatusSesi,
  UpdateAbsensiDTO,
  UpdateSesiDTO,
} from "../validations/absensi.validation.ts";
import type { UserRole } from "./token.service.ts";

const ABSENSI_INCLUDE = {
  user: { select: { id: true, nama: true, email: true, nim: true, role: true } },
  sesiAbsensi: {
    select: {
      id: true,
      judul: true,
      tanggal: true,
      waktuMulai: true,
      waktuSelesai: true,
      status: true,
      createdByUserId: true,
    },
  },
} as const;

const SESI_INCLUDE = {
  createdBy: { select: { id: true, nama: true, email: true, role: true } },
} as const;

export async function listSesi(actorId: number, actorRole: UserRole, statusFilter?: StatusSesi) {
  const where: Record<string, unknown> = {};
  if (statusFilter) where["status"] = statusFilter;

  if (actorRole === "DOSEN") {
    where["createdByUserId"] = actorId;
  } else if (actorRole === "MAHASISWA") {
    where["status"] = "OPEN";
  }

  return prisma.sesiAbsensi.findMany({
    where,
    include: SESI_INCLUDE,
    orderBy: { tanggal: "desc" },
  });
}

export async function getSesiById(sesiId: number, actorId: number, actorRole: UserRole) {
  const sesi = await prisma.sesiAbsensi.findUnique({
    where: { id: sesiId },
    include: SESI_INCLUDE,
  });
  if (!sesi) throw notFoundError(`Sesi absensi dengan ID ${sesiId} tidak ditemukan`);

  if (actorRole === "DOSEN" && sesi.createdByUserId !== actorId) {
    throw forbiddenError("Anda hanya dapat mengakses sesi yang Anda buat");
  }
  if (actorRole === "MAHASISWA" && sesi.status !== "OPEN") {
    throw forbiddenError("Sesi absensi tidak sedang dibuka");
  }
  return sesi;
}

export async function createSesi(actorId: number, payload: CreateSesiDTO) {
  return prisma.sesiAbsensi.create({
    data: {
      ...payload,
      createdByUserId: actorId,
    },
    include: SESI_INCLUDE,
  });
}

export async function updateSesi(
  sesiId: number,
  actorId: number,
  actorRole: UserRole,
  payload: UpdateSesiDTO,
) {
  const existing = await prisma.sesiAbsensi.findUnique({ where: { id: sesiId } });
  if (!existing) throw notFoundError(`Sesi absensi dengan ID ${sesiId} tidak ditemukan`);

  if (actorRole === "DOSEN" && existing.createdByUserId !== actorId) {
    throw forbiddenError("Anda hanya dapat mengubah sesi yang Anda buat");
  }

  const nextMulai = payload.waktuMulai ?? existing.waktuMulai;
  const nextSelesai = payload.waktuSelesai ?? existing.waktuSelesai;
  if (nextSelesai.getTime() <= nextMulai.getTime()) {
    throw validationError("waktuSelesai harus lebih besar dari waktuMulai");
  }

  return prisma.sesiAbsensi.update({
    where: { id: sesiId },
    data: payload,
    include: SESI_INCLUDE,
  });
}

export async function deleteSesi(sesiId: number) {
  const existing = await prisma.sesiAbsensi.findUnique({ where: { id: sesiId }, select: { id: true } });
  if (!existing) throw notFoundError(`Sesi absensi dengan ID ${sesiId} tidak ditemukan`);
  await prisma.sesiAbsensi.delete({ where: { id: sesiId } });
}

export async function recordAbsensi(actorId: number, payload: CreateAbsensiDTO) {
  const sesi = await prisma.sesiAbsensi.findUnique({ where: { id: payload.sesiAbsensiId } });
  if (!sesi) {
    throw notFoundError(`Sesi absensi dengan ID ${payload.sesiAbsensiId} tidak ditemukan`);
  }
  if (sesi.status !== "OPEN") {
    throw conflictError("Absensi hanya dapat dicatat ketika sesi berstatus OPEN");
  }

  const now = new Date();
  if (now.getTime() < sesi.waktuMulai.getTime() || now.getTime() > sesi.waktuSelesai.getTime()) {
    throw validationError("Pencatatan absensi di luar rentang waktu sesi yang diizinkan");
  }

  // Unique constraint (userId, sesiAbsensiId) melindungi dari duplikasi & race condition (P2002 -> 409)
  return prisma.absensi.create({
    data: {
      userId: actorId,
      sesiAbsensiId: payload.sesiAbsensiId,
      status: payload.status,
      keterangan: payload.keterangan ?? null,
      waktuPencatatan: now,
    },
    include: ABSENSI_INCLUDE,
  });
}

export async function listMyAbsensi(actorId: number) {
  return prisma.absensi.findMany({
    where: { userId: actorId },
    include: ABSENSI_INCLUDE,
    orderBy: { waktuPencatatan: "desc" },
  });
}

export async function listAbsensi(
  actorId: number,
  actorRole: UserRole,
  filters: { sesiAbsensiId?: number; status?: StatusAbsensi; nim?: string },
) {
  const where: Record<string, unknown> = {};
  if (filters.sesiAbsensiId !== undefined) where["sesiAbsensiId"] = filters.sesiAbsensiId;
  if (filters.status) where["status"] = filters.status;
  if (filters.nim) where["user"] = { nim: filters.nim };

  if (actorRole === "DOSEN") {
    where["sesiAbsensi"] = { createdByUserId: actorId };
  }

  return prisma.absensi.findMany({
    where,
    include: ABSENSI_INCLUDE,
    orderBy: { waktuPencatatan: "desc" },
  });
}

export async function getAbsensiById(absensiId: number, actorId: number, actorRole: UserRole) {
  const record = await prisma.absensi.findUnique({
    where: { id: absensiId },
    include: ABSENSI_INCLUDE,
  });
  if (!record) throw notFoundError(`Data absensi dengan ID ${absensiId} tidak ditemukan`);

  if (actorRole === "MAHASISWA" && record.userId !== actorId) {
    throw forbiddenError("Anda hanya dapat melihat absensi milik Anda sendiri");
  }
  if (actorRole === "DOSEN" && record.sesiAbsensi.createdByUserId !== actorId) {
    throw forbiddenError("Anda hanya dapat melihat absensi pada sesi yang Anda buat");
  }
  return record;
}

export async function updateAbsensi(
  absensiId: number,
  actorId: number,
  actorRole: UserRole,
  payload: UpdateAbsensiDTO,
) {
  const record = await prisma.absensi.findUnique({
    where: { id: absensiId },
    include: { sesiAbsensi: { select: { createdByUserId: true } } },
  });
  if (!record) throw notFoundError(`Data absensi dengan ID ${absensiId} tidak ditemukan`);

  if (actorRole === "DOSEN" && record.sesiAbsensi.createdByUserId !== actorId) {
    throw forbiddenError("Anda hanya dapat mengubah absensi pada sesi yang Anda buat");
  }

  return prisma.absensi.update({
    where: { id: absensiId },
    data: payload,
    include: ABSENSI_INCLUDE,
  });
}

export async function deleteAbsensi(absensiId: number) {
  const existing = await prisma.absensi.findUnique({ where: { id: absensiId }, select: { id: true } });
  if (!existing) throw notFoundError(`Data absensi dengan ID ${absensiId} tidak ditemukan`);
  await prisma.absensi.delete({ where: { id: absensiId } });
}
