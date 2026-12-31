
import type { Request, Response, NextFunction } from "express";
import * as anggotaService from "../service/anggota.service.ts";

// Struktur data anggota
interface Anggota {
  id_anggota: string;
  nama: string;
  nim: string;
  jabatan: string;
}

// Fungsi untuk mengecek kelengkapan data
const cekDataAnggota = (
  input: unknown,
  isUpdate: boolean = false
): string | null => {
  if (
    input === null ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return "Input harus menggunakan format JSON object";
  }

  const data = input as Record<string, unknown>;

  const semuaField = ["id_anggota", "nama", "nim", "jabatan"];
  const fieldEdit = ["nama", "nim", "jabatan"];

  const daftarField = isUpdate ? fieldEdit : semuaField;
  const keys = Object.keys(data);

  if (keys.length < 1) {
    return "Minimal satu data harus dimasukkan";
  }

  // Memastikan tidak ada properti yang tidak dikenal
  for (const key of keys) {
    if (!daftarField.includes(key)) {
      return `Properti '${key}' tidak termasuk data yang diperbolehkan`;
    }
  }

  // Mengecek tipe dan isi setiap nilai
  for (const key of keys) {
    const value = data[key];

    if (typeof value !== "string" || value.trim().length === 0) {
      return `Isi '${key}' harus berupa teks dan tidak boleh kosong`;
    }
  }

  // Memeriksa semua kolom saat penambahan data
  if (!isUpdate) {
    for (const key of semuaField) {
      if (!(key in data)) {
        return `Kolom '${key}' belum tersedia`;
      }
    }
  }

  return null;
};

// Mengecek parameter ID
const cekIdAnggota = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

// Mengambil seluruh daftar anggota
export const getAllAnggota = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const daftarAnggota = await anggotaService.findAll();

    return res.status(200).json({
      success: true,
      total: daftarAnggota.length,
      data: daftarAnggota,
    });
  } catch (err) {
    next(err);
  }
};

// Mengambil informasi anggota tertentu
export const getAnggotaById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const anggotaId = req.params.id;

    if (!cekIdAnggota(anggotaId)) {
      return res.status(400).json({
        success: false,
        message: "Parameter ID yang dimasukkan tidak sesuai",
      });
    }

    const anggota = await anggotaService.findById(anggotaId.trim());

    return res.status(200).json({
      success: true,
      data: anggota,
    });
  } catch (err) {
    next(err);
  }
};

// Menambahkan anggota baru
export const createAnggota = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const pesanError = cekDataAnggota(req.body);

    if (pesanError !== null) {
      return res.status(400).json({
        success: false,
        message: pesanError,
      });
    }

    const input = req.body as Anggota;

    const anggotaBaru = await anggotaService.create({
      id_anggota: input.id_anggota.trim(),
      nama: input.nama.trim(),
      nim: input.nim.trim(),
      jabatan: input.jabatan.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Data anggota baru telah berhasil disimpan",
      data: anggotaBaru,
    });
  } catch (err) {
    next(err);
  }
};

// Memperbarui informasi anggota
export const updateAnggota = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const anggotaId = req.params.id;

    if (!cekIdAnggota(anggotaId)) {
      return res.status(400).json({
        success: false,
        message: "ID anggota yang diberikan tidak valid",
      });
    }

    const pesanError = cekDataAnggota(req.body, true);

    if (pesanError !== null) {
      return res.status(400).json({
        success: false,
        message: pesanError,
      });
    }

    const input = req.body as Record<string, string>;

    const perubahan: {
      nama?: string;
      nim?: string;
      jabatan?: string;
    } = {};

    // Mengisi data yang akan diubah
    if ("nama" in input) {
      perubahan.nama = input.nama.trim();
    }

    if ("nim" in input) {
      perubahan.nim = input.nim.trim();
    }

    if ("jabatan" in input) {
      perubahan.jabatan = input.jabatan.trim();
    }

    const hasil = await anggotaService.update(
      anggotaId.trim(),
      perubahan
    );

    return res.status(200).json({
      success: true,
      message: "Perubahan data anggota berhasil dilakukan",
      data: hasil,
    });
  } catch (err) {
    next(err);
  }
};

// Menghapus anggota dari daftar
export const deleteAnggota = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const anggotaId = req.params.id;

    if (!cekIdAnggota(anggotaId)) {
      return res.status(400).json({
        success: false,
        message: "ID anggota tidak dapat digunakan",
      });
    }

    await anggotaService.delete(anggotaId.trim());

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

// Menggabungkan seluruh fungsi controller
export const anggotaController = {
  getAllAnggota,
  getAnggotaById,
  createAnggota,
  updateAnggota,
  deleteAnggota,
};

export default anggotaController;
