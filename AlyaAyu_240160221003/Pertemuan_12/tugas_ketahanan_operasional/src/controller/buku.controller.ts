import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import { bukuService, type CreateBukuDTO, type UpdateBukuDTO } from "../service/buku.service.ts";
import type { RequestDivalidasi } from "../middleware/validation.middleware.ts";

const bacaId = (idMentah: unknown): number => {
  if (typeof idMentah !== "string" || !/^\d+$/.test(idMentah)) {
    throw validationError(["Parameter ID buku harus berupa angka positif"]);
  }
  const id = Number(idMentah);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw validationError(["Parameter ID buku harus berupa angka positif"]);
  }
  return id;
};

const bacaCreateBuku = (body: unknown): CreateBukuDTO => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const tahun = record.tahun;
  const stok = record.stok;

  if (judul === "") errors.push("Field 'judul' wajib diisi dan tidak boleh kosong");
  if (penulis === "") errors.push("Field 'penulis' wajib diisi dan tidak boleh kosong");
  if (typeof tahun !== "number" || !Number.isInteger(tahun) || tahun < 1000 || tahun > 2100) {
    errors.push("Field 'tahun' harus berupa angka antara 1000 sampai 2100");
  }
  if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > 2_147_483_647) {
    errors.push("Field 'stok' harus berupa angka bulat non-negatif");
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return { judul, penulis, tahun: tahun as number, stok: stok as number };
};

const bacaUpdateBuku = (body: unknown): UpdateBukuDTO => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  if (Object.hasOwn(record, "id")) {
    throw validationError(["Field 'id' tidak dapat diubah melalui endpoint PATCH"]);
  }

  const allowedFields = ["judul", "penulis", "tahun", "stok"];
  const keys = Object.keys(record);
  if (keys.length === 0) {
    throw validationError(["Isi minimal satu field yang ingin diperbarui (judul, penulis, tahun, atau stok)"]);
  }

  const invalid = keys.filter((field) => !allowedFields.includes(field));
  if (invalid.length > 0) {
    throw validationError([`Field '${invalid[0]}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const payload: UpdateBukuDTO = {};

  if (Object.hasOwn(record, "judul")) {
    if (typeof record.judul !== "string" || record.judul.trim() === "") {
      errors.push("Field 'judul' harus berupa teks dan tidak boleh kosong");
    } else {
      payload.judul = record.judul.trim();
    }
  }

  if (Object.hasOwn(record, "penulis")) {
    if (typeof record.penulis !== "string" || record.penulis.trim() === "") {
      errors.push("Field 'penulis' harus berupa teks dan tidak boleh kosong");
    } else {
      payload.penulis = record.penulis.trim();
    }
  }

  if (Object.hasOwn(record, "tahun")) {
    const t = record.tahun;
    if (typeof t !== "number" || !Number.isInteger(t) || t < 1000 || t > 2100) {
      errors.push("Field 'tahun' harus berupa angka antara 1000 sampai 2100");
    } else {
      payload.tahun = t;
    }
  }

  if (Object.hasOwn(record, "stok")) {
    const s = record.stok;
    if (typeof s !== "number" || !Number.isSafeInteger(s) || s < 0 || s > 2_147_483_647) {
      errors.push("Field 'stok' harus berupa angka bulat non-negatif");
    } else {
      payload.stok = s;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return payload;
};

export const getAll: RequestHandler = async (req, res) => {
  const filter = (req as RequestDivalidasi).queryTervalidasi ?? {};
  const data = await bukuService.findAll(filter);
  res.status(200).json({ success: true, total: data.length, data });
};

export const getById: RequestHandler = async (req, res) => {
  const data = await bukuService.findById(bacaId(req.params.id));
  res.status(200).json({ success: true, data });
};

export const create: RequestHandler = async (req, res) => {
  const result = await bukuService.create(bacaCreateBuku(req.body));
  res.status(201).json({ success: true, message: "Data buku berhasil ditambahkan", data: result });
};

export const update: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const updated = await bukuService.update(id, bacaUpdateBuku(req.body));
  res.status(200).json({ success: true, message: "Data buku berhasil diperbarui", data: updated });
};

export const deleteBuku: RequestHandler = async (req, res) => {
  await bukuService.delete(bacaId(req.params.id));
  res.status(204).send();
};

export { deleteBuku as delete };

export const bukuController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuController;
