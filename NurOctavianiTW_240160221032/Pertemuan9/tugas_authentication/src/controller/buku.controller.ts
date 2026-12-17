import type { Request, Response, NextFunction } from "express";
import { bukuService, NotFoundError, ConflictError } from "../service/buku.service.ts";

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await bukuService.findAll();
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
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa angka positif",
      });
    }

    const data = await bukuService.findById(id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ success: false, message: error.message });
    }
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

    const { judul, penulis, tahun, stok } = req.body as Record<string, unknown>;

    if (typeof judul !== "string" || judul.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Field 'judul' wajib diisi dan tidak boleh kosong",
      });
    }
    if (typeof penulis !== "string" || penulis.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Field 'penulis' wajib diisi dan tidak boleh kosong",
      });
    }
    if (typeof tahun !== "number" || !Number.isInteger(tahun) || tahun < 1000 || tahun > 2100) {
      return res.status(400).json({
        success: false,
        message: "Field 'tahun' harus berupa angka antara 1000 sampai 2100",
      });
    }
    if (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0) {
      return res.status(400).json({
        success: false,
        message: "Field 'stok' harus berupa angka bulat dan tidak boleh negatif",
      });
    }

    const result = await bukuService.create({
      judul: judul.trim(),
      penulis: penulis.trim(),
      tahun,
      stok,
    });

    return res.status(201).json({
      success: true,
      message: "Data buku berhasil ditambahkan",
      data: result,
    });
  } catch (error) {
    if (error instanceof ConflictError) {
      return res.status(409).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa angka positif",
      });
    }
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON yang valid",
      });
    }

    const body = req.body as Record<string, unknown>;
    const allowedFields = ["judul", "penulis", "tahun", "stok"];
    const providedFields = allowedFields.filter((f) =>
      Object.prototype.hasOwnProperty.call(body, f)
    );

    if (providedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Isi minimal satu field yang ingin diperbarui (judul, penulis, tahun, atau stok)",
      });
    }

    const invalidFields = Object.keys(body).filter((f) => !allowedFields.includes(f));
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field '${invalidFields[0]}' tidak diizinkan`,
      });
    }

    const updatePayload: { judul?: string; penulis?: string; tahun?: number; stok?: number } = {};
    if (Object.prototype.hasOwnProperty.call(body, "judul")) {
      if (typeof body.judul !== "string" || body.judul.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Field 'judul' harus berupa teks dan tidak boleh kosong",
        });
      }
      updatePayload.judul = body.judul.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "penulis")) {
      if (typeof body.penulis !== "string" || body.penulis.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Field 'penulis' harus berupa teks dan tidak boleh kosong",
        });
      }
      updatePayload.penulis = body.penulis.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "tahun")) {
      if (
        typeof body.tahun !== "number" ||
        !Number.isInteger(body.tahun) ||
        body.tahun < 1000 ||
        body.tahun > 2100
      ) {
        return res.status(400).json({
          success: false,
          message: "Field 'tahun' harus berupa angka antara 1000 sampai 2100",
        });
      }
      updatePayload.tahun = body.tahun;
    }
    if (Object.prototype.hasOwnProperty.call(body, "stok")) {
      if (typeof body.stok !== "number" || !Number.isInteger(body.stok) || body.stok < 0) {
        return res.status(400).json({
          success: false,
          message: "Field 'stok' harus berupa angka bulat dan tidak boleh negatif",
        });
      }
      updatePayload.stok = body.stok;
    }

    const updated = await bukuService.update(id, updatePayload);
    return res.status(200).json({
      success: true,
      message: "Data buku berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const deleteBuku = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa angka positif",
      });
    }

    await bukuService.delete(id);
    return res.status(204).send();
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const bukuController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuController;
