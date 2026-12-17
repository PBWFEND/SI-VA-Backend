import type { Request, Response, NextFunction } from "express";
import { bukuService, NotFoundError, ConflictError } from "../service/buku.service.ts";
import type { RequestTervalidasi } from "../middleware/validation.middleware.ts";

const MAX_INT32 = 2_147_483_647;

const parsePositiveId = (raw: unknown): number | null => {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    return null;
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0 || id > MAX_INT32) {
    return null;
  }
  return id;
};

export const getAll = async (req: RequestTervalidasi, res: Response, next: NextFunction) => {
  try {
    const data = await bukuService.findAll(req.filterBuku ?? {});
    return res.status(200).json({ success: true, total: data.length, data });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa bilangan bulat positif",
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

    const body = req.body as Record<string, unknown>;
    const errors: string[] = [];

    const judul = typeof body.judul === "string" ? body.judul.trim() : "";
    if (typeof body.judul !== "string" || judul.length < 3 || judul.length > 100) {
      errors.push("Field 'judul' wajib berupa teks dengan panjang 3 sampai 100 karakter");
    }

    const penulis = typeof body.penulis === "string" ? body.penulis.trim() : "";
    if (typeof body.penulis !== "string" || penulis.length < 2 || penulis.length > 80) {
      errors.push("Field 'penulis' wajib berupa teks dengan panjang 2 sampai 80 karakter");
    }

    const tahun = body.tahun;
    if (typeof tahun !== "number" || !Number.isInteger(tahun) || tahun < 1000 || tahun > 2100) {
      errors.push("Field 'tahun' harus berupa bilangan bulat antara 1000 sampai 2100");
    }

    const stok = body.stok;
    if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > MAX_INT32) {
      errors.push(`Field 'stok' harus berupa bilangan bulat antara 0 sampai ${MAX_INT32}`);
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Data buku tidak valid",
        details: errors,
      });
    }

    const result = await bukuService.create({
      judul,
      penulis,
      tahun: tahun as number,
      stok: stok as number,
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
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa bilangan bulat positif",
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

    const errors: string[] = [];
    const updatePayload: { judul?: string; penulis?: string; tahun?: number; stok?: number } = {};

    if (Object.prototype.hasOwnProperty.call(body, "judul")) {
      const judul = typeof body.judul === "string" ? body.judul.trim() : "";
      if (typeof body.judul !== "string" || judul.length < 3 || judul.length > 100) {
        errors.push("Field 'judul' harus berupa teks dengan panjang 3 sampai 100 karakter");
      } else {
        updatePayload.judul = judul;
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, "penulis")) {
      const penulis = typeof body.penulis === "string" ? body.penulis.trim() : "";
      if (typeof body.penulis !== "string" || penulis.length < 2 || penulis.length > 80) {
        errors.push("Field 'penulis' harus berupa teks dengan panjang 2 sampai 80 karakter");
      } else {
        updatePayload.penulis = penulis;
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, "tahun")) {
      if (
        typeof body.tahun !== "number" ||
        !Number.isInteger(body.tahun) ||
        body.tahun < 1000 ||
        body.tahun > 2100
      ) {
        errors.push("Field 'tahun' harus berupa bilangan bulat antara 1000 sampai 2100");
      } else {
        updatePayload.tahun = body.tahun;
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, "stok")) {
      if (
        typeof body.stok !== "number" ||
        !Number.isSafeInteger(body.stok) ||
        body.stok < 0 ||
        body.stok > MAX_INT32
      ) {
        errors.push(`Field 'stok' harus berupa bilangan bulat antara 0 sampai ${MAX_INT32}`);
      } else {
        updatePayload.stok = body.stok;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Data pembaruan buku tidak valid",
        details: errors,
      });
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
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID buku harus berupa bilangan bulat positif",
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
