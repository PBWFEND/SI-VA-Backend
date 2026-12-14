/**
 * Pertemuan 13 — Middleware validasi query parameter GET /absensi menggunakan fungsi validasi terpusat.
 */

import type { Request, RequestHandler } from "express";
import type { AbsensiFilter } from "../service/absensi.service.ts";
import { validasiQueryAbsensiParams } from "../validation/absensi.validation.ts";

export type RequestDivalidasi = Request & {
  queryTervalidasi?: AbsensiFilter;
};

export const validasiQueryAbsensi: RequestHandler = (request, _response, next) => {
  try {
    (request as RequestDivalidasi).queryTervalidasi = validasiQueryAbsensiParams(
      request.query as Record<string, unknown>
    );
    next();
  } catch (err) {
    next(err);
  }
};
