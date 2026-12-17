import type { RequestHandler, Response } from "express";
import { bukuService } from "../service/buku.service.ts";
import { validationError } from "../errors/app-error.ts";
import type { RequestTervalidasi } from "../middleware/validation.middleware.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const MAX_INT32 = 2_147_483_647;

const parsePositiveId = (raw: unknown): number => {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    throw validationError(["Parameter ID buku harus berupa bilangan bulat positif"]);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0 || id > MAX_INT32) {
    throw validationError(["Parameter ID buku di luar rentang yang diizinkan"]);
  }
  return id;
};

const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

export const getAll: RequestHandler = async (req: RequestTervalidasi, res: Response) => {
  const data = await bukuService.findAll(req.filterBuku ?? {});
  return res.status(200).json({
    success: true,
    total: data.length,
    data,
    requestId: reqId(req),
  });
};

export const getById: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  const data = await bukuService.findById(id);
  return res.status(200).json({
    success: true,
    data,
    requestId: reqId(req),
  });
};

export const create: RequestHandler = async (req, res) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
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
    throw validationError(errors, "Data buku tidak valid");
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
    requestId: reqId(req),
  });
};

export const update: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const body = req.body as Record<string, unknown>;
  const allowedFields = ["judul", "penulis", "tahun", "stok"];
  const providedFields = allowedFields.filter((f) =>
    Object.prototype.hasOwnProperty.call(body, f)
  );
  if (providedFields.length === 0) {
    throw validationError([
      "Isi minimal satu field yang ingin diperbarui (judul, penulis, tahun, atau stok)",
    ]);
  }
  const invalidFields = Object.keys(body).filter((f) => !allowedFields.includes(f));
  if (invalidFields.length > 0) {
    throw validationError([`Field '${invalidFields[0]}' tidak diizinkan`]);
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
    throw validationError(errors, "Data pembaruan buku tidak valid");
  }

  const updated = await bukuService.update(id, updatePayload);
  return res.status(200).json({
    success: true,
    message: "Data buku berhasil diperbarui",
    data: updated,
    requestId: reqId(req),
  });
};

export const deleteBuku: RequestHandler = async (req, res) => {
  const id = parsePositiveId(req.params.id);
  await bukuService.delete(id);
  return res.status(204).send();
};

export const bukuController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuController;
