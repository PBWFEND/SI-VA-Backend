import type { Request, RequestHandler } from "express";
import { forbiddenError, validationError } from "../errors/app-error.ts";
import { ambilBuku, buatBuku, daftarBuku } from "../service/buku.service.ts";

type DataBuku = {
  judul: string;
  penulis: string;
  stok: number;
};

type FilterBuku = {
  judul?: string;
  minStok?: number;
};

const stokValid = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value >= 0 &&
  value <= 2_147_483_647;

const bacaId = (idMentah: Request["params"][string]): number => {
  const nilai = typeof idMentah === "string" ? Number(idMentah) : undefined;
  if (typeof idMentah !== "string" || !/^\d+$/.test(idMentah) || nilai === undefined || nilai <= 0) {
    throw validationError(["Parameter id harus berupa bilangan bulat positif"]);
  }
  return nilai;
};

const bacaFilter = (query: Request["query"]): FilterBuku => {
  const errors: string[] = [];
  const filter: FilterBuku = {};

  const judulMentah = query.judul;
  if (judulMentah !== undefined) {
    if (typeof judulMentah !== "string") {
      errors.push("judul harus berupa teks tunggal");
    } else if (judulMentah.length > 100) {
      errors.push("judul maksimal 100 karakter");
    } else {
      filter.judul = judulMentah;
    }
  }

  const stokMentah = query.minStok;
  if (stokMentah !== undefined) {
    const nilai = typeof stokMentah === "string" ? Number(stokMentah) : undefined;
    if (typeof stokMentah !== "string" || !/^\d+$/.test(stokMentah) || nilai === undefined) {
      errors.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      filter.minStok = nilai;
    }
  }

  if (errors.length > 0) throw validationError(errors);
  return filter;
};

const bacaBuku = (body: unknown): DataBuku => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Body harus berupa object JSON"]);
  }

  const record = body as Record<string, unknown>;
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : "";
  const stokMentah = record.stok;
  const errors: string[] = [];

  if (judul === "") {
    errors.push("judul wajib diisi");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  if (penulis === "") {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  let stok = 0;
  if (stokValid(stokMentah)) {
    stok = stokMentah;
  } else if (stokMentah !== undefined) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0) throw validationError(errors);
  return { judul, penulis, stok };
};

export const handlerDaftarBuku: RequestHandler = async (request, response) => {
  const buku = await daftarBuku(bacaFilter(request.query));
  response.status(200).json({ success: true, message: "Daftar buku", data: buku });
};

export const handlerDetailBuku: RequestHandler = async (request, response) => {
  const buku = await ambilBuku(bacaId(request.params.id));
  response.status(200).json({ success: true, message: "Detail buku", data: buku });
};

export const handlerKhususBuku: RequestHandler = async (request, response) => {
  const role = request.headers["x-role"];
  if (role !== "dosen" && role !== "staf") {
    throw forbiddenError("Hanya peran dosen atau staf yang dapat mengakses endpoint khusus buku");
  }
  response.status(200).json({ success: true, message: "Akses khusus diberikan" });
};

export const handlerBuatBuku: RequestHandler = async (request, response) => {
  const buku = await buatBuku(bacaBuku(request.body));
  response.status(201).json({ success: true, message: "Buku dibuat", data: buku });
};
