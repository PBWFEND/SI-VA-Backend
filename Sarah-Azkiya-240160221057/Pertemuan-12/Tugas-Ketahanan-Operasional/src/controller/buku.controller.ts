import type { RequestHandler } from "express";
import { bukuService } from "../service/buku.service.ts";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const MAX_INT_32 = 2_147_483_647;

function bacaId(rawId: unknown): number {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    throw validationError(["Parameter id harus berupa bilangan bulat positif"]);
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT_32) {
    throw validationError(["Parameter id di luar rentang bilangan bulat valid"]);
  }
  return id;
}

export const handlerDaftarBuku: RequestHandler = async (req, res) => {
  const errors: string[] = [];
  const filter: { minStok?: number; judul?: string } = {};

  if (req.query.minStok !== undefined) {
    if (
      typeof req.query.minStok !== "string" ||
      req.query.minStok === "" ||
      !/^\d+$/.test(req.query.minStok)
    ) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      const minStok = Number(req.query.minStok);
      if (!Number.isSafeInteger(minStok) || minStok < 0 || minStok > MAX_INT_32) {
        errors.push("minStok di luar rentang database");
      } else {
        filter.minStok = minStok;
      }
    }
  }

  if (req.query.judul !== undefined) {
    if (typeof req.query.judul !== "string" || req.query.judul.trim() === "") {
      errors.push("judul pada query harus berupa teks non-kosong");
    } else {
      filter.judul = req.query.judul.trim();
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Parameter query tidak valid");
  }

  const daftar = await bukuService.findAll(filter);
  res.status(200).json({
    success: true,
    message: "Daftar buku berhasil diambil",
    data: daftar,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerDetailBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  const buku = await bukuService.findById(id);
  res.status(200).json({
    success: true,
    message: "Detail buku berhasil diambil",
    data: buku,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerBuatBuku: RequestHandler = async (req, res) => {
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }

  const { judul, penulis, tahun, stok } = req.body as Record<string, unknown>;
  const errors: string[] = [];

  if (typeof judul !== "string" || judul.trim().length < 2 || judul.trim().length > 100) {
    errors.push("judul wajib berupa string 2-100 karakter");
  }
  if (
    typeof penulis !== "string" ||
    penulis.trim().length === 0 ||
    penulis.trim().length > 80
  ) {
    errors.push("penulis wajib berupa string 1-80 karakter");
  }

  let tahunValid = 2024;
  if (tahun !== undefined) {
    if (
      typeof tahun !== "number" ||
      !Number.isSafeInteger(tahun) ||
      tahun < 1000 ||
      tahun > 2100
    ) {
      errors.push("tahun harus berupa bilangan bulat antara 1000 dan 2100");
    } else {
      tahunValid = tahun;
    }
  }

  let stokValid = 0;
  if (stok !== undefined) {
    if (
      typeof stok !== "number" ||
      !Number.isSafeInteger(stok) ||
      stok < 0 ||
      stok > MAX_INT_32
    ) {
      errors.push("stok harus berupa bilangan bulat non-negatif");
    } else {
      stokValid = stok;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Validasi input buku gagal");
  }

  const buku = await bukuService.create({
    judul: (judul as string).trim(),
    penulis: (penulis as string).trim(),
    tahun: tahunValid,
    stok: stokValid,
  });

  res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data: buku,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerUbahBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
    throw validationError(["Body request harus berupa objek JSON"]);
  }
  const body = req.body as Record<string, unknown>;
  if (Object.keys(body).length === 0) {
    throw validationError(["Minimal satu field harus dikirim untuk pembaruan"]);
  }

  const errors: string[] = [];
  const dataUpdate: Record<string, string | number> = {};

  if (body.judul !== undefined) {
    if (typeof body.judul !== "string" || body.judul.trim().length < 2 || body.judul.trim().length > 100) {
      errors.push("judul harus berupa string 2-100 karakter");
    } else {
      dataUpdate.judul = body.judul.trim();
    }
  }
  if (body.penulis !== undefined) {
    if (typeof body.penulis !== "string" || body.penulis.trim().length === 0 || body.penulis.trim().length > 80) {
      errors.push("penulis harus berupa string 1-80 karakter");
    } else {
      dataUpdate.penulis = body.penulis.trim();
    }
  }
  if (body.tahun !== undefined) {
    if (
      typeof body.tahun !== "number" ||
      !Number.isSafeInteger(body.tahun) ||
      body.tahun < 1000 ||
      body.tahun > 2100
    ) {
      errors.push("tahun harus berupa bilangan bulat 1000-2100");
    } else {
      dataUpdate.tahun = body.tahun;
    }
  }
  if (body.stok !== undefined) {
    if (
      typeof body.stok !== "number" ||
      !Number.isSafeInteger(body.stok) ||
      body.stok < 0 ||
      body.stok > MAX_INT_32
    ) {
      errors.push("stok harus berupa bilangan bulat non-negatif");
    } else {
      dataUpdate.stok = body.stok;
    }
  }

  if (errors.length > 0 || Object.keys(dataUpdate).length === 0) {
    throw validationError(errors.length > 0 ? errors : ["Tidak ada field valid"]);
  }

  const updated = await bukuService.update(id, dataUpdate);
  res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data: updated,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerHapusBuku: RequestHandler = async (req, res) => {
  const id = bacaId(req.params.id);
  await bukuService.delete(id);
  res.status(204).send();
};
