import type { Request, Response, NextFunction } from "express";

export interface FilterBukuQuery {
  judul?: string;
  minStok?: number;
}

export interface RequestTervalidasi extends Request {
  filterBuku?: FilterBukuQuery;
}

const MAX_INT32 = 2_147_483_647;

/**
 * Memvalidasi query parameter GET /buku (judul dan minStok) sebelum mencapai controller.
 */
export const validasiFilterBuku = (
  req: RequestTervalidasi,
  res: Response,
  next: NextFunction
) => {
  const errors: string[] = [];
  const hasil: FilterBukuQuery = {};

  if (req.query.judul !== undefined) {
    if (typeof req.query.judul !== "string" || req.query.judul.length > 100) {
      errors.push("Query 'judul' harus berupa teks maksimal 100 karakter");
    } else {
      const bersih = req.query.judul.trim();
      if (bersih.length > 0) {
        hasil.judul = bersih;
      }
    }
  }

  if (req.query.minStok !== undefined) {
    const raw = req.query.minStok;
    if (typeof raw !== "string" || raw.trim() === "" || !/^\d+$/.test(raw.trim())) {
      errors.push("Query 'minStok' harus berupa bilangan bulat non-negatif");
    } else {
      const angka = Number(raw.trim());
      if (!Number.isSafeInteger(angka) || angka < 0 || angka > MAX_INT32) {
        errors.push(`Query 'minStok' harus berada antara 0 sampai ${MAX_INT32}`);
      } else {
        hasil.minStok = angka;
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Parameter query tidak valid",
      details: errors,
    });
  }

  req.filterBuku = hasil;
  next();
};
