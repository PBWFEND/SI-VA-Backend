import type { NextFunction, Request, Response } from "express";
import { absensiService } from "../service/absensi.service.ts";

const isValidIsoDate = (tanggal: unknown): tanggal is string =>
  typeof tanggal === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(tanggal) &&
  !Number.isNaN(Date.parse(`${tanggal}T00:00:00.000Z`)) &&
  new Date(`${tanggal}T00:00:00.000Z`).toISOString().slice(0, 10) === tanggal;

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, kegiatan } = req.query;
    const filters: { status?: string; kegiatan?: string } = {};

    if (status !== undefined) {
      if (typeof status !== "string" || !["Hadir", "Izin", "Sakit"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Parameter query 'status' harus berupa Hadir, Izin, atau Sakit",
        });
      }
      filters.status = status;
    }

    if (kegiatan !== undefined) {
      if (typeof kegiatan !== "string" || kegiatan.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Parameter query 'kegiatan' harus berupa teks yang tidak kosong",
        });
      }
      filters.kegiatan = kegiatan.trim();
    }

    const data = await absensiService.findAll(filters);
    return res.status(200).json({
      success: true,
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string" || id.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Parameter ID absensi harus berupa teks yang tidak kosong",
      });
    }

    const data = await absensiService.findById(id.trim());
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const { id_absensi, id_anggota, kegiatan, tanggal, status } = req.body as Record<
      string,
      unknown
    >;

    if (typeof id_absensi !== "string" || id_absensi.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Field 'id_absensi' wajib diisi dan tidak boleh kosong",
      });
    }

    if (typeof id_anggota !== "string" || id_anggota.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Field 'id_anggota' wajib diisi dan tidak boleh kosong",
      });
    }

    if (typeof kegiatan !== "string" || kegiatan.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Field 'kegiatan' wajib diisi dan tidak boleh kosong",
      });
    }

    if (!isValidIsoDate(tanggal)) {
      return res.status(400).json({
        success: false,
        message: "Field 'tanggal' wajib menggunakan format YYYY-MM-DD",
      });
    }

    if (typeof status !== "string" || !["Hadir", "Izin", "Sakit"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Field 'status' wajib berupa Hadir, Izin, atau Sakit",
      });
    }

    const result = await absensiService.create({
      id_absensi: id_absensi.trim(),
      id_anggota: id_anggota.trim(),
      kegiatan: kegiatan.trim(),
      tanggal,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Data absensi berhasil ditambahkan",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string" || id.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Parameter ID absensi harus berupa teks yang tidak kosong",
      });
    }

    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const body = req.body as Record<string, unknown>;

    if (Object.prototype.hasOwnProperty.call(body, "id_absensi")) {
      return res.status(400).json({
        success: false,
        message: "Field 'id_absensi' tidak dapat diubah melalui endpoint PATCH",
      });
    }

    const allowedFields = ["id_anggota", "kegiatan", "tanggal", "status"];
    const providedFields = allowedFields.filter((field) =>
      Object.prototype.hasOwnProperty.call(body, field),
    );

    if (providedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Isi minimal satu field yang ingin diperbarui (id_anggota, kegiatan, tanggal, atau status)",
      });
    }

    const invalidFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field '${invalidFields[0]}' tidak diizinkan`,
      });
    }

    const updatePayload: {
      id_anggota?: string;
      kegiatan?: string;
      tanggal?: string;
      status?: string;
    } = {};

    if (Object.prototype.hasOwnProperty.call(body, "id_anggota")) {
      if (typeof body.id_anggota !== "string" || body.id_anggota.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Field 'id_anggota' harus berupa teks dan tidak boleh kosong",
        });
      }
      updatePayload.id_anggota = body.id_anggota.trim();
    }

    if (Object.prototype.hasOwnProperty.call(body, "kegiatan")) {
      if (typeof body.kegiatan !== "string" || body.kegiatan.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Field 'kegiatan' harus berupa teks dan tidak boleh kosong",
        });
      }
      updatePayload.kegiatan = body.kegiatan.trim();
    }

    if (Object.prototype.hasOwnProperty.call(body, "tanggal")) {
      if (!isValidIsoDate(body.tanggal)) {
        return res.status(400).json({
          success: false,
          message: "Field 'tanggal' wajib menggunakan format YYYY-MM-DD",
        });
      }
      updatePayload.tanggal = body.tanggal;
    }

    if (Object.prototype.hasOwnProperty.call(body, "status")) {
      if (
        typeof body.status !== "string" ||
        !["Hadir", "Izin", "Sakit"].includes(body.status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Field 'status' wajib berupa Hadir, Izin, atau Sakit",
        });
      }
      updatePayload.status = body.status;
    }

    const updated = await absensiService.update(id.trim(), updatePayload);

    return res.status(200).json({
      success: true,
      message: "Data absensi berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAbsensi = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string" || id.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Parameter ID absensi harus berupa teks yang tidak kosong",
      });
    }

    await absensiService.delete(id.trim());
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export { deleteAbsensi as delete };

export const absensiController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteAbsensi,
};

export default absensiController;
