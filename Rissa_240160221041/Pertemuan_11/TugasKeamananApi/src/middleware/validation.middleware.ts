import type { Request, RequestHandler } from "express";

export type RequestTervalidasi = Request & {
  idValid?: number;
  queryBuku?: { judul?: string; minStok?: number };
};

export const validasiParamId: RequestHandler = (req, res, next) => {
  const rawId = req.params.id;
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    res.status(400).json({ success: false, message: "Parameter ID harus berupa bilangan bulat positif" });
    return;
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2_147_483_647) {
    res.status(400).json({ success: false, message: "Parameter ID di luar rentang yang diizinkan" });
    return;
  }
  (req as RequestTervalidasi).idValid = id;
  next();
};

export const validasiQueryBuku: RequestHandler = (req, res, next) => {
  const { judul, minStok } = req.query;
  const errors: string[] = [];
  const hasil: { judul?: string; minStok?: number } = {};

  if (judul !== undefined) {
    if (typeof judul !== "string") {
      errors.push("judul harus berupa teks");
    } else if (judul.length > 100) {
      errors.push("judul maksimal 100 karakter");
    } else if (/[\u0000-\u001f\u007f]/.test(judul)) {
      errors.push("judul tidak boleh mengandung karakter kontrol");
    } else {
      hasil.judul = judul.trim();
    }
  }

  if (minStok !== undefined) {
    if (typeof minStok !== "string" || !/^\d+$/.test(minStok)) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      const angka = Number(minStok);
      if (!Number.isSafeInteger(angka) || angka > 2_147_483_647) {
        errors.push("minStok melebihi batas maksimal");
      } else {
        hasil.minStok = angka;
      }
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Validasi query gagal", errors });
    return;
  }

  (req as RequestTervalidasi).queryBuku = hasil;
  next();
};

export const validasiBodyBuku: RequestHandler = (req, res, next) => {
  const body = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ success: false, message: "Body harus berupa object JSON" });
    return;
  }

  const errors: string[] = [];
  const judul = typeof body.judul === "string" ? body.judul.trim() : "";
  const penulis = typeof body.penulis === "string" ? body.penulis.trim() : "";
  const stok = body.stok;

  if (!judul) errors.push("judul wajib diisi");
  else if (judul.length < 3) errors.push("judul minimal 3 karakter");
  else if (judul.length > 100) errors.push("judul maksimal 100 karakter");

  if (!penulis) errors.push("penulis wajib diisi");
  else if (penulis.length < 2) errors.push("penulis minimal 2 karakter");
  else if (penulis.length > 80) errors.push("penulis maksimal 80 karakter");

  if (stok !== undefined) {
    if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > 2_147_483_647) {
      errors.push("stok harus berupa bilangan bulat non-negatif");
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Validasi data buku gagal", errors });
    return;
  }

  req.body = { judul, penulis, stok: stok ?? 0 };
  next();
};