import type { Request, RequestHandler } from "express";

import {
  validationError,
} from "../errors/app-error.ts";

import {
  daftarBuku as ambilDaftarBuku,
  ambilBuku as ambilBukuService,
  buatBuku as buatBukuService,
} from "../service/buku.service.ts";

import type {
  DataBuku,
  FilterBuku,
} from "../service/buku.service.ts";

const stokValid = (nilai: unknown): nilai is number => {
  return (
    typeof nilai === "number" &&
    Number.isSafeInteger(nilai) &&
    nilai >= 0 &&
    nilai <= 2147483647
  );
};

const bacaId = (nilai: string): number => {
  if (!/^\d+$/.test(nilai)) {
    throw validationError(
      { id: "ID harus berupa angka bulat positif." },
      "ID tidak valid"
    );
  }

  const id = Number(nilai);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw validationError(
      { id: "ID harus berupa angka bulat positif." },
      "ID tidak valid"
    );
  }

  return id;
};

const bacaFilter = (query: Request["query"]): FilterBuku => {
  const filter: FilterBuku = {};

  if (query.judul !== undefined) {
    if (
      typeof query.judul !== "string" ||
      query.judul.trim() === "" ||
      query.judul.length > 100
    ) {
      throw validationError(
        { judul: "Judul harus berupa teks maksimal 100 karakter." }
      );
    }

    filter.judul = query.judul.trim();
  }

  if (query.minStok !== undefined) {
    if (
      typeof query.minStok !== "string" ||
      !/^\d+$/.test(query.minStok)
    ) {
      throw validationError(
        { minStok: "minStok harus berupa angka bulat non-negatif." }
      );
    }

    const minStok = Number(query.minStok);

    if (!stokValid(minStok)) {
      throw validationError(
        { minStok: "Nilai minStok tidak valid." }
      );
    }

    filter.minStok = minStok;
  }

  return filter;
};


const bacaBuku = (body: unknown): DataBuku => {
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw validationError(
      { body: "Data buku harus berupa objek JSON." }
    );
  }

  const data = body as Record<string, unknown>;

  const judul =
    typeof data.judul === "string" ? data.judul.trim() : "";

  const penulis =
    typeof data.penulis === "string" ? data.penulis.trim() : "";

  const tahun = data.tahun;
  const stok = data.stok === undefined ? 0 : data.stok;

  const details: Record<string, string> = {};

  if (!judul || judul.length > 100) {
    details.judul = "Judul wajib diisi dan maksimal 100 karakter.";
  }

  if (!penulis || penulis.length > 80) {
    details.penulis = "Penulis wajib diisi dan maksimal 80 karakter.";
  }

  if (
    typeof tahun !== "number" ||
    !Number.isSafeInteger(tahun) ||
    tahun < 1000 ||
    tahun > 9999
  ) {
    details.tahun = "Tahun harus berupa angka bulat 4 digit.";
  }

  if (!stokValid(stok)) {
    details.stok = "Stok harus berupa angka bulat non-negatif.";
  }

  if (Object.keys(details).length > 0) {
    throw validationError(details);
  }

  return {
    judul,
    penulis,
    tahun: tahun as number,
    stok: stok as number,
  };
};

// GET /api/buku
export const daftarBuku: RequestHandler = async (req, res, next) => {
  try {
    const filter = bacaFilter(req.query);
    const buku = await ambilDaftarBuku(filter);

    res.status(200).json({
      success: true,
      data: buku,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/buku/:id
export const ambilBuku: RequestHandler = async (req, res, next) => {
  try {
    const idParam = req.params.id;

if (typeof idParam !== "string") {
  throw validationError(
    { id: "ID harus berupa teks angka yang valid." },
    "ID tidak valid"
  );
}

const id = bacaId(idParam);
    const buku = await ambilBukuService(id);

    res.status(200).json({
      success: true,
      data: buku,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/buku
export const buatBuku: RequestHandler = async (req, res, next) => {
  try {
    const data = bacaBuku(req.body);
    const buku = await buatBukuService(data);

    res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan.",
      data: buku,
    });
  } catch (error) {
    next(error);
  }
};
