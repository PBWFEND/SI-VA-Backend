import type { NextFunction, Response } from "express";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import type { AuthenticatedRequest } from "../middlewares/auth.ts";
import {
  createSesi,
  deleteAbsensi,
  deleteSesi,
  getAbsensiById,
  getSesiById,
  listAbsensi,
  listMyAbsensi,
  listSesi,
  recordAbsensi,
  updateAbsensi,
  updateSesi,
} from "../services/absensi.service.ts";
import {
  VALID_STATUS_ABSENSI,
  VALID_STATUS_SESI,
  parsePositiveId,
  validateCreateAbsensi,
  validateCreateSesi,
  validateUpdateAbsensi,
  validateUpdateSesi,
  type StatusAbsensi,
  type StatusSesi,
} from "../validations/absensi.validation.ts";

export async function getSesiList(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const rawStatus = req.query["status"];
    let statusFilter: StatusSesi | undefined;
    if (rawStatus !== undefined) {
      if (
        typeof rawStatus !== "string" ||
        !(VALID_STATUS_SESI as readonly string[]).includes(rawStatus)
      ) {
        throw validationError(`Parameter status harus salah satu dari: ${VALID_STATUS_SESI.join(", ")}`);
      }
      statusFilter = rawStatus as StatusSesi;
    }

    const data = await listSesi(req.user.sub, req.user.role, statusFilter);
    res.status(200).json({
      success: true,
      message: "Daftar sesi absensi berhasil diambil",
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSesiDetail(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const sesiId = parsePositiveId(req.params["id"], "ID sesi absensi");
    const data = await getSesiById(sesiId, req.user.sub, req.user.role);
    res.status(200).json({
      success: true,
      message: "Detail sesi absensi berhasil diambil",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function postSesi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const payload = validateCreateSesi(req.body);
    const data = await createSesi(req.user.sub, payload);
    res.status(201).json({
      success: true,
      message: "Sesi absensi berhasil dibuat",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchSesi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const sesiId = parsePositiveId(req.params["id"], "ID sesi absensi");
    const payload = validateUpdateSesi(req.body);
    const data = await updateSesi(sesiId, req.user.sub, req.user.role, payload);
    res.status(200).json({
      success: true,
      message: "Sesi absensi berhasil diperbarui",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeSesi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sesiId = parsePositiveId(req.params["id"], "ID sesi absensi");
    await deleteSesi(sesiId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function postAbsensi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const payload = validateCreateAbsensi(req.body);
    const data = await recordAbsensi(req.user.sub, payload);
    res.status(201).json({
      success: true,
      message: "Absensi berhasil dicatat",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyAbsensi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const data = await listMyAbsensi(req.user.sub);
    res.status(200).json({
      success: true,
      message: "Riwayat absensi Anda berhasil diambil",
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAbsensiList(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const rawSesiId = req.query["sesiAbsensiId"];
    const rawStatus = req.query["status"];
    const rawNim = req.query["nim"];

    let sesiAbsensiId: number | undefined;
    if (rawSesiId !== undefined) {
      sesiAbsensiId = parsePositiveId(rawSesiId, "Parameter sesiAbsensiId");
    }

    let status: StatusAbsensi | undefined;
    if (rawStatus !== undefined) {
      if (
        typeof rawStatus !== "string" ||
        !(VALID_STATUS_ABSENSI as readonly string[]).includes(rawStatus)
      ) {
        throw validationError(`Parameter status harus salah satu dari: ${VALID_STATUS_ABSENSI.join(", ")}`);
      }
      status = rawStatus as StatusAbsensi;
    }

    let nim: string | undefined;
    if (rawNim !== undefined) {
      if (typeof rawNim !== "string" || rawNim.trim() === "") {
        throw validationError("Parameter nim tidak boleh kosong");
      }
      nim = rawNim.trim();
    }

    const data = await listAbsensi(req.user.sub, req.user.role, { sesiAbsensiId, status, nim });
    res.status(200).json({
      success: true,
      message: "Daftar absensi berhasil diambil",
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAbsensiDetail(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const absensiId = parsePositiveId(req.params["id"], "ID absensi");
    const data = await getAbsensiById(absensiId, req.user.sub, req.user.role);
    res.status(200).json({
      success: true,
      message: "Detail absensi berhasil diambil",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchAbsensi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const absensiId = parsePositiveId(req.params["id"], "ID absensi");
    const payload = validateUpdateAbsensi(req.body);
    const data = await updateAbsensi(absensiId, req.user.sub, req.user.role, payload);
    res.status(200).json({
      success: true,
      message: "Data absensi berhasil diperbarui",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeAbsensi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const absensiId = parsePositiveId(req.params["id"], "ID absensi");
    await deleteAbsensi(absensiId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
