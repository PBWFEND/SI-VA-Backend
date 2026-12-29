import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger/logger.ts";
import {
  ambilSemuaAbsensi,
  ambilAbsensiById,
  tambahAbsensi,
  ubahAbsensi,
  hapusAbsensi,
} from "../service/absensiService.ts";
import {
  validasiIdAbsensi,
  validasiInputPatchAbsensi,
  validasiInputPostAbsensi,
  validasiQueryAbsensi,
} from "../validation/absensiValidation.ts";

export async function getSemuaAbsensi(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filter = validasiQueryAbsensi(req.query as Record<string, unknown>);
    const data = await ambilSemuaAbsensi(filter);

    logger.debug("Berhasil mengambil daftar absensi", {
      requestId: req.requestId,
      context: { total: data.length, filter },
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
    const id = validasiIdAbsensi(req.params.id);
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
    const payload = validasiInputPostAbsensi(req.body);
    const data = await tambahAbsensi(payload);

    logger.info("Data absensi baru berhasil ditambahkan", {
      requestId: req.requestId,
      context: {
        absensiId: data.id,
        anggotaId: data.anggotaId,
        status: data.status,
      },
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
    const id = validasiIdAbsensi(req.params.id);
    const payload = validasiInputPatchAbsensi(req.body);
    const data = await ubahAbsensi(id, payload);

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
    const id = validasiIdAbsensi(req.params.id);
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
