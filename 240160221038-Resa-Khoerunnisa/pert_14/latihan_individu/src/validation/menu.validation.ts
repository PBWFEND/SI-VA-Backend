
import { validationError } from "../errors/app-error.ts";

export type DataMenu = {
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
  tersedia?: boolean;
};

export const validasiDataMenu = (input: unknown): DataMenu => {
  if (
    input === null ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw validationError(["Data menu harus berupa objek"]);
  }

  const data = input as Record<string, unknown>;
  const details: string[] = [];

  const nama =
    typeof data.nama === "string" ? data.nama.trim() : "";

  const kategori =
    typeof data.kategori === "string" ? data.kategori.trim() : "";

  const harga = data.harga;
  const stok = data.stok;
  const tersedia = data.tersedia;

 if (nama.length < 3) details.push("Nama menu minimal 3 karakter");
 if (nama.length > 100) details.push("Nama menu maksimal 100 karakter");

  if (kategori === "") {
    details.push("Kategori wajib diisi");
  }

  if (
    typeof harga !== "number" ||
    !Number.isInteger(harga) ||
    harga <= 0
  ) {
    details.push("Harga harus berupa bilangan positif");
  }

  if (
    typeof stok !== "number" ||
    !Number.isInteger(stok) ||
    stok < 0
  ) {
    details.push("Stok tidak boleh negatif");
  }

  if (
    tersedia !== undefined &&
    typeof tersedia !== "boolean"
  ) {
    details.push("Status tersedia harus berupa boolean");
  }

  if (details.length > 0) {
    throw validationError(details, "Data menu tidak valid");
  }

  return {
    nama,
    kategori,
    harga: harga as number,
    stok: stok as number,
    ...(tersedia !== undefined && { tersedia: tersedia as boolean }),
  };
};
