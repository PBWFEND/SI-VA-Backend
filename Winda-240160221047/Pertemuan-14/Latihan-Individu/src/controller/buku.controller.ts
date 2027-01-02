import type { Request, Response } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import {
  ambilBuku,
  buatBuku,
  daftarBuku,
} from "../service/buku.service.ts";
import {
  validasiDataBuku,
  validasiFilter,
} from "../validation/buku.validation.ts";

/** Memeriksa ID buku dari parameter URL. */
const bacaId = (nilai: string): number => {
  if (!/^[1-9]\d*$/.test(nilai)) {
    throw validationError(
      ["ID buku harus berupa angka positif"],
      "ID buku tidak valid",
    );
  }

  const id = Number(nilai);

  if (!Number.isSafeInteger(id)) {
    throw validationError(
      ["ID buku harus berupa angka positif"],
      "ID buku tidak valid",
    );
  }

  return id;
};

/** Menampilkan seluruh buku atau berdasarkan filter. */
export const handlerDaftarBuku = (
  request: Request,
  response: Response,
): void => {
  const filter = validasiFilter(
    request.query as Record<string, unknown>,
  );

  const data = daftarBuku(filter);
  const requestId = (request as RequestBerId).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Daftar buku berhasil diambil",
    data,
    requestId,
  });
};

/** Menampilkan detail buku berdasarkan ID. */
export const handlerDetailBuku = (
  request: Request,
  response: Response,
): void => {
  const parameterId = request.params.id;
  const nilaiId = Array.isArray(parameterId)
    ? parameterId[0] ?? ""
    : parameterId ?? "";

  const id = bacaId(nilaiId);
  const data = ambilBuku(id);
  const requestId = (request as RequestBerId).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Detail buku berhasil diambil",
    data,
    requestId,
  });
};

/** Menambahkan buku baru. */
export const handlerBuatBuku = (
  request: Request,
  response: Response,
): void => {
  const dataBuku = validasiDataBuku(request.body);
  const data = buatBuku(dataBuku);
  const requestId = (request as RequestBerId).requestId ?? "-";

  response.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data,
    requestId,
  });
};
