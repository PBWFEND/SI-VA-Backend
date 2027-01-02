import type {
  Request,
  Response,
  RequestHandler,
} from "express";

import {
  validationError,
} from "../errors/app-error.ts";

import type {
  RequestBerId,
} from "../middleware/request-context.middleware.ts";

import {
  daftarBuku,
  ambilBuku,
  buatBuku,
  hapusBuku,
} from "../service/buku.service.ts";

import {
  validasiDataBuku,
  validasiFilter,
} from "../validation/buku.validation.ts";

const bacaId = (
  idMentah: Request["params"][string],
): number => {
  const nilai =
    typeof idMentah === "string" &&
    /^\d+$/.test(idMentah)
      ? Number(idMentah)
      : undefined;

  if (
    nilai === undefined ||
    !Number.isSafeInteger(nilai) ||
    nilai <= 0
  ) {
    throw validationError([
      "Parameter id harus berupa bilangan bulat positif",
    ]);
  }

  return nilai;
};

const idRequest = (request: Request): string =>
  (request as RequestBerId).requestId ?? "-";

export const handlerDaftarBuku: RequestHandler = (
  request,
  response,
) => {
  const buku = daftarBuku(
    validasiFilter(request.query),
  );

  response.status(200).json({
    success: true,
    message: "Daftar buku",
    data: buku,
    requestId: idRequest(request),
  });
};

export const handlerDetailBuku: RequestHandler = (
  request,
  response,
) => {
  const buku = ambilBuku(
    bacaId(request.params.id),
  );

  response.status(200).json({
    success: true,
    message: "Detail buku",
    data: buku,
    requestId: idRequest(request),
  });
};

export const handlerBuatBuku: RequestHandler = (
  request,
  response,
) => {
  const buku = buatBuku(
    validasiDataBuku(request.body),
  );

  response.status(201).json({
    success: true,
    message: "Buku dibuat",
    data: buku,
    requestId: idRequest(request),
  });
};

export const hapusBukuController: RequestHandler = (
  request,
  response,
) => {
  const id = bacaId(request.params.id);
  hapusBuku(id);
  response.status(204).send();
};
