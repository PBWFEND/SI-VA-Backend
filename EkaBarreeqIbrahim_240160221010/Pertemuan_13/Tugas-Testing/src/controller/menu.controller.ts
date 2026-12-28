import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { ambilMenu, daftarMenu, hapusMenu, tambahMenu } from "../service/menu.service.ts";
import { validasiDataMenu, validasiFilter } from "../validation/menu.validation.ts";

const bacaId = (mentah: unknown): number => {
  if (typeof mentah !== "string" || !/^\d+$/.test(mentah)) throw validationError(["id harus berupa bilangan bulat positif"]);
  const angka = Number(mentah);
  if (!Number.isSafeInteger(angka) || angka <= 0) throw validationError(["id harus berupa bilangan bulat positif"]);
  return angka;
};

export const handlerDaftarMenu: RequestHandler = (request, response) => {
  const filter = validasiFilter(request.query as Record<string, unknown>);
  response.status(200).json({ success: true, data: daftarMenu(filter), requestId: (request as RequestBerId).requestId ?? "-" });
};

export const handlerDetailMenu: RequestHandler = (request, response) => {
  const menu = ambilMenu(bacaId(request.params.id));
  response.status(200).json({ success: true, data: menu, requestId: (request as RequestBerId).requestId ?? "-" });
};

export const handlerTambahMenu: RequestHandler = (request, response) => {
  const dibuat = tambahMenu(validasiDataMenu(request.body));
  response.status(201).json({ success: true, message: "Menu dibuat", data: dibuat, requestId: (request as RequestBerId).requestId ?? "-" });
};

export const handlerHapusMenu: RequestHandler = (request, response) => {
  hapusMenu(bacaId(request.params.id));
  response.status(204).send();
};
