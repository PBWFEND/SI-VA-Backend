import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.ts";
import { logger } from "../logger/logger.ts";
import {
  ambilSemuaAbsensi,
  ambilAbsensiById,
  tambahAbsensi,
  ubahAbsensi,
  hapusAbsensi,
} from "../service/absensiService.ts";

const statusValid = ["Hadir", "Izin", "Sakit", "Alpa"];

function validasiId(id: string | string[] | undefined): number {
  if (typeof id !== "string") {
    throw AppError.validationError(
      "ID absensi harus berupa bilangan bulat positif"
    );
  }

  const nilai = Number(id);
  if (!Number.isInteger(nilai) || nilai <= 0) {
    throw AppError.validationError(
      "ID absensi harus berupa bilangan bulat positif"
    );
  }

  return nilai;
}

export async function getSemuaAbsensi(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await ambilSemuaAbsensi();
    logger.debug("Berhasil mengambil daftar absensi", {
      requestId: req.requestId,
      context: { total: data.length },
    });

    res.status(200).json({
      success: true,
      message: "Daftar absensi berhasil diambil",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAbsensiById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = validasiId(req.params.id);
    const data = await ambilAbsensiById(id);

    logger.debug("Berhasil mengambil detail absensi", {
      requestId: req.requestId,
      context: { absensiId: id },
    });

    res.status(200).json({
      success: true,
      message: "Detail absensi berhasil diambil",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function postAbsensi(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      throw AppError.validationError("Input absensi tidak valid", {
        reason: "Request body harus berupa objek JSON",
      });
    }

    const { anggotaId, tanggal, waktuMasuk, status, keterangan } = req.body as {
      anggotaId?: unknown;
      tanggal?: unknown;
      waktuMasuk?: unknown;
      status?: unknown;
      keterangan?: unknown;
    };

    if (
      typeof anggotaId !== "number" ||
      !Number.isInteger(anggotaId) ||
      anggotaId <= 0 ||
      typeof tanggal !== "string" ||
      isNaN(Date.parse(tanggal)) ||
      typeof status !== "string" ||
      !statusValid.includes(status) ||
      (waktuMasuk !== undefined &&
        waktuMasuk !== null &&
        typeof waktuMasuk !== "string") ||
      (keterangan !== undefined &&
        keterangan !== null &&
        typeof keterangan !== "string")
    ) {
      throw AppError.validationError(
        "Input absensi tidak valid",
        "Periksa anggotaId, tanggal, waktuMasuk, status, dan keterangan"
      );
    }

    const data = await tambahAbsensi({
      anggotaId,
      tanggal: new Date(tanggal),
      waktuMasuk,
      status,
      keterangan,
    });

    logger.info("Data absensi baru berhasil ditambahkan", {
      requestId: req.requestId,
      context: { absensiId: data.id, anggotaId: data.anggotaId, status: data.status },
    });

    res.status(201).json({
      success: true,
      message: "Absensi berhasil ditambahkan",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchAbsensi(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = validasiId(req.params.id);

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      Object.keys(req.body).length === 0
    ) {
      throw AppError.validationError("Data perubahan absensi tidak valid");
    }

    const { anggotaId, tanggal, waktuMasuk, status, keterangan } = req.body as {
      anggotaId?: unknown;
      tanggal?: unknown;
      waktuMasuk?: unknown;
      status?: unknown;
      keterangan?: unknown;
    };

    if (
      (anggotaId !== undefined &&
        (typeof anggotaId !== "number" ||
          !Number.isInteger(anggotaId) ||
          anggotaId <= 0)) ||
      (tanggal !== undefined &&
        (typeof tanggal !== "string" || isNaN(Date.parse(tanggal)))) ||
      (status !== undefined &&
        (typeof status !== "string" || !statusValid.includes(status))) ||
      (waktuMasuk !== undefined &&
        waktuMasuk !== null &&
        typeof waktuMasuk !== "string") ||
      (keterangan !== undefined &&
        keterangan !== null &&
        typeof keterangan !== "string")
    ) {
      throw AppError.validationError("Data perubahan absensi tidak valid");
    }

    const data = await ubahAbsensi(id, {
      ...(anggotaId !== undefined && { anggotaId }),
      ...(tanggal !== undefined && { tanggal: new Date(tanggal) }),
      ...(waktuMasuk !== undefined && { waktuMasuk }),
      ...(status !== undefined && { status }),
      ...(keterangan !== undefined && { keterangan }),
    });

    logger.info("Data absensi berhasil diperbarui", {
      requestId: req.requestId,
      context: { absensiId: id },
    });

    res.status(200).json({
      success: true,
      message: "Absensi berhasil diperbarui",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAbsensi(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = validasiId(req.params.id);
    await hapusAbsensi(id);

    logger.info("Data absensi berhasil dihapus", {
      requestId: req.requestId,
      context: { absensiId: id },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
