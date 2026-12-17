import type { Request, Response, NextFunction } from "express";
import {
  validasiFilterBukuQuery,
  type FilterBukuValid,
} from "../validation/perpustakaan.validation.ts";

export interface RequestTervalidasi extends Request {
  filterBuku?: FilterBukuValid;
}

export const validasiFilterBuku = (
  req: RequestTervalidasi,
  _res: Response,
  next: NextFunction
) => {
  req.filterBuku = validasiFilterBukuQuery(req.query as Record<string, unknown>);
  next();
};
