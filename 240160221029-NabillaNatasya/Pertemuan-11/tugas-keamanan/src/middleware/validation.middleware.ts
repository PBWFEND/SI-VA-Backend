/**
 * Pertemuan 11 — Middleware validasi query string & parameter ID.
 * Tujuan: menolak parameter query atau route parameter yang tidak sesuai tipe, format,
 *         karakter kontrol, atau rentang integer 32-bit sebelum masuk ke controller/Prisma.
 */

import type { Request, RequestHandler } from "express";

export const statusValid = ["Hadir", "Izin", "Sakit", "Alpa"] as const;

export type AbsensiQueryValidated = {
  status?: string;
  nim?: string;
  tanggal?: string;
};

export type RequestDivalidasi = Request & {
  queryTervalidasi?: AbsensiQueryValidated;
};

const hasControlChars = (val: string) => /[\u0000-\u001f\u007f]/.test(val);

/** Validasi query parameter GET /absensi (status, nim, tanggal). */
export const validasiQueryAbsensi: RequestHandler = (request, response, next) => {
  const { status, nim, tanggal } = request.query;
  const errors: string[] = [];
  const hasil: AbsensiQueryValidated = {};

  if (status !== undefined) {
    if (typeof status !== "string" || !statusValid.includes(status as any)) {
      errors.push("Parameter query 'status' harus berupa salah satu dari: Hadir, Izin, Sakit, Alpa");
    } else {
      hasil.status = status;
    }
  }

  if (nim !== undefined) {
    if (typeof nim !== "string") {
      errors.push("Parameter query 'nim' harus berupa teks tunggal");
    } else {
      const trimmed = nim.trim();
      if (trimmed.length === 0 || trimmed.length > 20) {
        errors.push("Parameter query 'nim' harus 1 hingga 20 karakter");
      } else if (hasControlChars(trimmed)) {
        errors.push("Parameter query 'nim' tidak boleh memuat karakter kontrol");
      } else {
        hasil.nim = trimmed;
      }
    }
  }

  if (tanggal !== undefined) {
    if (typeof tanggal !== "string" || tanggal.length > 35 || hasControlChars(tanggal) || isNaN(Date.parse(tanggal))) {
      errors.push("Parameter query 'tanggal' harus berupa format tanggal yang valid (YYYY-MM-DD)");
    } else {
      hasil.tanggal = tanggal;
    }
  }

  if (errors.length > 0) {
    return response.status(400).json({
      success: false,
      message: "Validasi query gagal",
      errors,
    });
  }

  (request as RequestDivalidasi).queryTervalidasi = hasil;
  next();
};

