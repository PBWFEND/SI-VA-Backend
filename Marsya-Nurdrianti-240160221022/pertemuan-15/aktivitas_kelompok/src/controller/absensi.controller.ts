import type { Request, Response, NextFunction } from "express";
import { validationError } from "../errors.ts";
import {
  ambilSemuaAbsensi,
  ambilAbsensiById,
  tambahAbsensi,
  ubahAbsensi,
  hapusAbsensi,
  type CreateAbsensiDTO,
  type UpdateAbsensiDTO,
  type AbsensiFilter,
} from "../service/absensi.service.ts";

const STATUS_VALID = ["Hadir", "Izin", "Sakit", "Alpa"] as const;
const ALLOWED_FIELDS = [
  "nim",
  "namaMahasiswa",
  "tanggal",
  "waktuMasuk",
  "status",
  "keterangan",
];

function validasiId(paramId: unknown): number | null {
  if (typeof paramId !== "string" || paramId.trim() === "") {
    return null;
  }
  const nilai = Number(paramId);
  return Number.isInteger(nilai) && nilai > 0 ? nilai : null;
}

export async function getAllAbsensi(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { nim, status, tanggal } = req.query;
    const filters: AbsensiFilter = {};

    if (nim !== undefined) {
      if (typeof nim !== "string" || nim.trim() === "") {
        throw validationError("Parameter filter 'nim' harus berupa string yang tidak kosong");
      }
      filters.nim = nim.trim();
    }

    if (status !== undefined) {
      if (typeof status !== "string" || !STATUS_VALID.includes(status as (typeof STATUS_VALID)[number])) {
        throw validationError(`Parameter filter 'status' harus salah satu dari: ${STATUS_VALID.join(", ")}`);
      }
      filters.status = status;
    }

    if (tanggal !== undefined) {
      if (typeof tanggal !== "string" || isNaN(Date.parse(tanggal))) {
        throw validationError("Parameter filter 'tanggal' harus berupa format tanggal yang valid (misal YYYY-MM-DD)");
      }
      filters.tanggal = tanggal;
    }

    const data = await ambilSemuaAbsensi(filters);

    return res.status(200).json({
      success: true,
      message: "Daftar absensi berhasil diambil",
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAbsensiById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = validasiId(req.params["id"]);
    if (id === null) {
      throw validationError("ID absensi harus berupa bilangan bulat positif");
    }

    const data = await ambilAbsensiById(id);

    return res.status(200).json({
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
  next: NextFunction,
) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw validationError("Request body harus berupa objek JSON yang valid");
    }

    const unknownKeys = Object.keys(req.body).filter(
      (k) => !ALLOWED_FIELDS.includes(k),
    );
    if (unknownKeys.length > 0) {
      throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`);
    }

    const { nim, namaMahasiswa, tanggal, waktuMasuk, status, keterangan } =
      req.body;

    if (typeof nim !== "string" || nim.trim() === "") {
      throw validationError("Field 'nim' wajib diisi berupa string");
    }

    if (typeof namaMahasiswa !== "string" || namaMahasiswa.trim() === "") {
      throw validationError("Field 'namaMahasiswa' wajib diisi berupa string");
    }

    if (typeof tanggal !== "string" || isNaN(Date.parse(tanggal))) {
      throw validationError("Field 'tanggal' wajib diisi berupa tanggal yang valid (misal: 2026-11-02)");
    }

    if (typeof status !== "string" || !STATUS_VALID.includes(status as (typeof STATUS_VALID)[number])) {
      throw validationError(`Field 'status' wajib salah satu dari: ${STATUS_VALID.join(", ")}`);
    }

    if (
      waktuMasuk !== undefined &&
      waktuMasuk !== null &&
      (typeof waktuMasuk !== "string" || waktuMasuk.trim() === "")
    ) {
      throw validationError("Field 'waktuMasuk' harus berupa string yang tidak kosong jika dikirim");
    }

    if (
      keterangan !== undefined &&
      keterangan !== null &&
      typeof keterangan !== "string"
    ) {
      throw validationError("Field 'keterangan' harus berupa string jika dikirim");
    }

    const payload: CreateAbsensiDTO = {
      nim: nim.trim(),
      namaMahasiswa: namaMahasiswa.trim(),
      tanggal: new Date(tanggal),
      waktuMasuk: waktuMasuk ? waktuMasuk.trim() : null,
      status: status.trim(),
      keterangan: keterangan !== undefined && keterangan !== null ? keterangan.trim() : null,
    };

    const data = await tambahAbsensi(payload);

    return res.status(201).json({
      success: true,
      message: "Data absensi berhasil ditambahkan",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchAbsensi(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = validasiId(req.params["id"]);
    if (id === null) {
      throw validationError("ID absensi harus berupa bilangan bulat positif");
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw validationError("Request body harus berupa objek JSON yang valid");
    }

    const bodyKeys = Object.keys(req.body);
    if (bodyKeys.length === 0) {
      throw validationError("Request body tidak boleh kosong. Minimal satu field harus disertakan untuk pembaruan");
    }

    const unknownKeys = bodyKeys.filter((k) => !ALLOWED_FIELDS.includes(k));
    if (unknownKeys.length > 0) {
      throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`);
    }

    const { nim, namaMahasiswa, tanggal, waktuMasuk, status, keterangan } =
      req.body;
    const payload: UpdateAbsensiDTO = {};

    if (nim !== undefined) {
      if (typeof nim !== "string" || nim.trim() === "") {
        throw validationError("Field 'nim' harus berupa string yang tidak kosong");
      }
      payload.nim = nim.trim();
    }

    if (namaMahasiswa !== undefined) {
      if (typeof namaMahasiswa !== "string" || namaMahasiswa.trim() === "") {
        throw validationError("Field 'namaMahasiswa' harus berupa string yang tidak kosong");
      }
      payload.namaMahasiswa = namaMahasiswa.trim();
    }

    if (tanggal !== undefined) {
      if (typeof tanggal !== "string" || isNaN(Date.parse(tanggal))) {
        throw validationError("Field 'tanggal' harus berupa tanggal yang valid");
      }
      payload.tanggal = new Date(tanggal);
    }

    if (status !== undefined) {
      if (typeof status !== "string" || !STATUS_VALID.includes(status as (typeof STATUS_VALID)[number])) {
        throw validationError(`Field 'status' harus salah satu dari: ${STATUS_VALID.join(", ")}`);
      }
      payload.status = status.trim();
    }

    if (waktuMasuk !== undefined) {
      if (
        waktuMasuk !== null &&
        (typeof waktuMasuk !== "string" || waktuMasuk.trim() === "")
      ) {
        throw validationError("Field 'waktuMasuk' harus berupa string yang tidak kosong atau null");
      }
      payload.waktuMasuk = waktuMasuk ? waktuMasuk.trim() : null;
    }

    if (keterangan !== undefined) {
      if (keterangan !== null && typeof keterangan !== "string") {
        throw validationError("Field 'keterangan' harus berupa string atau null");
      }
      payload.keterangan = keterangan !== null ? keterangan.trim() : null;
    }

    const data = await ubahAbsensi(id, payload);

    return res.status(200).json({
      success: true,
      message: "Data absensi berhasil diperbarui",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAbsensi(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = validasiId(req.params["id"]);
    if (id === null) {
      throw validationError("ID absensi harus berupa bilangan bulat positif");
    }

    await hapusAbsensi(id);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export const absensiController = {
  getAll: getAllAbsensi,
  getById: getAbsensiById,
  create: postAbsensi,
  update: patchAbsensi,
  delete: deleteAbsensi,
};

export default absensiController;
