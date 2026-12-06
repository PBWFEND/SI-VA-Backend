import type { RequestHandler } from "express";
import { buatBuku, daftarBuku } from "../service/buku.service.ts";
import type { RequestDivalidasi } from "../middleware/validation.middleware.ts";

/** Menampilkan daftar buku berdasarkan filter yang sudah tervalidasi. */
export const handlerDaftarBuku: RequestHandler = async (request, response) => {
  const filter =
    (request as RequestDivalidasi).queryTervalidasi ?? {};

  const buku = await daftarBuku(filter);

  response.status(200).json({
    success: true,
    data: buku,
  });
};

/** Membuat buku baru dari body yang sudah tervalidasi middleware. */
export const handlerBuatBuku: RequestHandler = async (request, response) => {
  const data = (request as RequestDivalidasi).bodyTervalidasi;

  if (!data) {
    response.status(400).json({
      success: false,
      message: "Data buku belum tervalidasi",
    });
    return;
  }

  const buku = await buatBuku(data);

  response.status(201).json({
    success: true,
    data: buku,
  });
};
