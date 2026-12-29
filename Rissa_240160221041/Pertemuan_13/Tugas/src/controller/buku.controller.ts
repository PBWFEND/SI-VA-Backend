/**
 * Pertemuan 13 — Controller resource buku.
 * Tujuan: menerjemahkan request HTTP menjadi panggilan service dan membentuk
 *         response dengan status serta struktur yang dapat diuji.
 * Cara menjalankan: handler dipasangkan pada buku.routes.ts.
 * Contoh pengujian: POST /api/buku tanpa judul menghasilkan 400 dan details.
 */

import type { Request, RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts"; 
import { ambilBuku, buatBuku, daftarBuku, hapusBuku } from "../service/buku.service.ts";
import { validasiDataBuku, validasiFilter } from "../validation/buku.validation.ts";

/**
 * Membaca route parameter id. Express menyediakan `string | string[]`, sehingga
 * gerbang typeof dipakai sebelum konversi menjadi angka.
 */
const bacaId = (idMentah: Request["params"][string]): number => {
  const nilai = typeof idMentah === "string" && /^\d+$/.test(idMentah) ? Number(idMentah) : undefined;
  if (nilai === undefined || !Number.isSafeInteger(nilai)) {
    throw validationError(["Parameter id harus berupa bilangan bulat positif"]);
  }
  return nilai;
};

/** Mengambil pengenal request agar response sukses dan error memakai penanda yang sama. */
const idRequest = (request: Request): string => (request as RequestBerId).requestId ?? "-";

/** GET /api/buku — daftar buku dengan filter opsional dari query string. */
export const handlerDaftarBuku: RequestHandler = (request, response) => {
  const buku = daftarBuku(validasiFilter(request.query));
  response.status(200).json({
    success: true,
    message: "Daftar buku",
    data: buku,
    requestId: idRequest(request),
  });
};

/** GET /api/buku/:id — detail satu buku; 404 dilempar oleh service. */
export const handlerDetailBuku: RequestHandler = (request, response) => {
  const buku = ambilBuku(bacaId(request.params.id));
  response.status(200).json({
    success: true,
    message: "Detail buku",
    data: buku,
    requestId: idRequest(request),
  });
};

/** POST /api/buku — membuat buku; bentrok ditangani error handler sebagai 409. */
export const handlerBuatBuku: RequestHandler = (request, response) => {
  const buku = buatBuku(validasiDataBuku(request.body));
  response.status(201).json({
    success: true,
    message: "Buku dibuat",
    data: buku,
    requestId: idRequest(request),
  });
};

/** DELETE /api/buku/:id — menghapus buku; mengembalikan 204 tanpa body. */
export const handlerHapusBuku: RequestHandler = (request, response) => {
  hapusBuku(bacaId(request.params.id));
  response.status(204).send();
};
