import type { Request, Response, NextFunction } from "express";

export interface ValidatedBukuQuery {
  penulis?: string;
  judul?: string;
  tahun?: number;
  minStok?: number;
}

export interface RequestWithValidatedQuery extends Request {
  validatedBukuQuery?: ValidatedBukuQuery;
}

const MAX_INT_32 = 2_147_483_647;

/**
 * Memvalidasi parameter :id agar berupa bilangan bulat positif dalam rentang 32-bit.
 */
export const validasiParamId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const idRaw = req.params.id;
  if (typeof idRaw !== "string" || !/^\d+$/.test(idRaw)) {
    return res.status(400).json({
      success: false,
      message: "Parameter id harus berupa bilangan bulat positif",
    });
  }

  const id = Number(idRaw);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT_32) {
    return res.status(400).json({
      success: false,
      message: "Parameter id di luar rentang bilangan bulat yang valid",
    });
  }

  next();
};

/**
 * Memvalidasi query string pada GET /api/buku (penulis, judul, tahun, minStok)
 * sebelum mencapai controller agar terhindar dari tipe array/object dan NaN.
 */
export const validasiQueryBuku = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors: string[] = [];
  const hasil: ValidatedBukuQuery = {};

  if (req.query.penulis !== undefined) {
    if (typeof req.query.penulis !== "string" || req.query.penulis.trim() === "") {
      errors.push("Query penulis harus berupa string non-kosong");
    } else if (req.query.penulis.trim().length > 80) {
      errors.push("Query penulis maksimal 80 karakter");
    } else {
      hasil.penulis = req.query.penulis.trim();
    }
  }

  if (req.query.judul !== undefined) {
    if (typeof req.query.judul !== "string" || req.query.judul.trim() === "") {
      errors.push("Query judul harus berupa string non-kosong");
    } else if (req.query.judul.trim().length > 100) {
      errors.push("Query judul maksimal 100 karakter");
    } else {
      hasil.judul = req.query.judul.trim();
    }
  }

  if (req.query.tahun !== undefined) {
    if (typeof req.query.tahun !== "string" || !/^\d+$/.test(req.query.tahun)) {
      errors.push("Query tahun harus berupa bilangan bulat antara 1000 dan 2100");
    } else {
      const tahun = Number(req.query.tahun);
      if (!Number.isSafeInteger(tahun) || tahun < 1000 || tahun > 2100) {
        errors.push("Query tahun harus berada di antara 1000 dan 2100");
      } else {
        hasil.tahun = tahun;
      }
    }
  }

  if (req.query.minStok !== undefined) {
    if (
      typeof req.query.minStok !== "string" ||
      req.query.minStok === "" ||
      !/^\d+$/.test(req.query.minStok)
    ) {
      errors.push("Query minStok harus berupa bilangan bulat non-negatif");
    } else {
      const minStok = Number(req.query.minStok);
      if (!Number.isSafeInteger(minStok) || minStok < 0 || minStok > MAX_INT_32) {
        errors.push("Query minStok di luar rentang bilangan bulat database");
      } else {
        hasil.minStok = minStok;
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

  (req as RequestWithValidatedQuery).validatedBukuQuery = hasil;
  next();
};
