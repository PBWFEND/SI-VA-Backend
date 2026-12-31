
import type { Request, Response, NextFunction } from "express";
import { absensiService } from "../service/absensi.service.ts";

/**
 * Menampilkan seluruh data absensi berdasarkan filter.
 * GET /absensi
 */
export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { status, kegiatan } = req.query;

    const filters: {
      status?: string;
      kegiatan?: string;
    } = {};

    // Pemeriksaan parameter status
    const statusList = ["Hadir", "Izin", "Sakit"];

    if (status !== undefined) {
      if (typeof status !== "string" || !statusList.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Status hanya dapat diisi Hadir, Izin, atau Sakit",
        });
      }

      filters.status = status;
    }

    // Pemeriksaan parameter kegiatan
    if (kegiatan !== undefined) {
      if (typeof kegiatan !== "string" || !kegiatan.trim()) {
        return res.status(400).json({
          success: false,
          message: "Nama kegiatan tidak boleh kosong",
        });
      }

      filters.kegiatan = kegiatan.trim();
    }

    const result = await absensiService.findAll(filters);

    return res.status(200).json({
      success: true,
      total: result.length,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Menampilkan satu data absensi berdasarkan ID.
 * GET /absensi/:id
 */
export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const absensiId = req.params.id;

    if (typeof absensiId !== "string" || !absensiId.trim()) {
      return res.status(400).json({
        success: false,
        message: "ID absensi harus diisi dengan benar",
      });
    }

    const result = await absensiService.findById(absensiId.trim());

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Menyimpan data absensi baru.
 * POST /absensi
 */
export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = req.body;

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Data yang dikirim harus berbentuk objek JSON",
      });
    }

    const {
      id_absensi,
      id_anggota,
      kegiatan,
      tanggal,
      status,
    } = body;

    // Memastikan ID absensi tersedia
    if (typeof id_absensi !== "string" || !id_absensi.trim()) {
      return res.status(400).json({
        success: false,
        message: "ID absensi belum diisi",
      });
    }

    // Memeriksa identitas anggota
    if (typeof id_anggota !== "string" || !id_anggota.trim()) {
      return res.status(400).json({
        success: false,
        message: "ID anggota wajib diisi",
      });
    }

    // Memeriksa nama kegiatan
    if (typeof kegiatan !== "string" || !kegiatan.trim()) {
      return res.status(400).json({
        success: false,
        message: "Kegiatan harus diisi terlebih dahulu",
      });
    }

    // Memastikan tanggal sesuai dengan YYYY-MM-DD
    const validTanggal =
      typeof tanggal === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(tanggal) &&
      !Number.isNaN(Date.parse(`${tanggal}T00:00:00.000Z`)) &&
      new Date(`${tanggal}T00:00:00.000Z`)
        .toISOString()
        .slice(0, 10) === tanggal;

    if (!validTanggal) {
      return res.status(400).json({
        success: false,
        message: "Tanggal harus menggunakan format YYYY-MM-DD",
      });
    }

    // Memeriksa pilihan status kehadiran
    if (
      typeof status !== "string" ||
      !["Hadir", "Izin", "Sakit"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status absensi tidak sesuai pilihan",
      });
    }

    const payload = {
      id_absensi: id_absensi.trim(),
      id_anggota: id_anggota.trim(),
      kegiatan: kegiatan.trim(),
      tanggal,
      status,
    };

    const savedData = await absensiService.create(payload);

    return res.status(201).json({
      success: true,
      message: "Absensi baru berhasil disimpan",
      data: savedData,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Mengubah informasi absensi yang sudah tersimpan.
 * PATCH /absensi/:id
 */
export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const absensiId = req.params.id;
    const body = req.body;

    // Validasi ID
    if (typeof absensiId !== "string" || !absensiId.trim()) {
      return res.status(400).json({
        success: false,
        message: "ID absensi tidak valid",
      });
    }

    // Pemeriksaan bentuk data
    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Body harus berupa objek JSON",
      });
    }

    // ID absensi tidak termasuk data yang dapat diperbarui
    if ("id_absensi" in body) {
      return res.status(400).json({
        success: false,
        message: "ID absensi tidak boleh diganti",
      });
    }

    const allowedFields = [
      "id_anggota",
      "kegiatan",
      "tanggal",
      "status",
    ];

    const bodyFields = Object.keys(body);

    // Memeriksa apakah ada data yang dikirim
    if (bodyFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Masukkan minimal satu data untuk diperbarui",
      });
    }

    // Menolak properti selain yang diperbolehkan
    const unknownField = bodyFields.find(
      (field) => !allowedFields.includes(field)
    );

    if (unknownField) {
      return res.status(400).json({
        success: false,
        message: `Properti ${unknownField} tidak dapat digunakan`,
      });
    }

    const payload: {
      id_anggota?: string;
      kegiatan?: string;
      tanggal?: string;
      status?: string;
    } = {};

    // Update identitas anggota
    if ("id_anggota" in body) {
      if (
        typeof body.id_anggota !== "string" ||
        !body.id_anggota.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "ID anggota tidak boleh kosong",
        });
      }

      payload.id_anggota = body.id_anggota.trim();
    }

    // Update kegiatan
    if ("kegiatan" in body) {
      if (
        typeof body.kegiatan !== "string" ||
        !body.kegiatan.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Nama kegiatan wajib diisi",
        });
      }

      payload.kegiatan = body.kegiatan.trim();
    }

    // Update tanggal absensi
    if ("tanggal" in body) {
      const date = body.tanggal;

      const validDate =
        typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) &&
        new Date(`${date}T00:00:00.000Z`)
          .toISOString()
          .slice(0, 10) === date;

      if (!validDate) {
        return res.status(400).json({
          success: false,
          message: "Format tanggal yang digunakan harus YYYY-MM-DD",
        });
      }

      payload.tanggal = date;
    }

    // Update status kehadiran
    if ("status" in body) {
      const validStatus = ["Hadir", "Izin", "Sakit"];

      if (
        typeof body.status !== "string" ||
        !validStatus.includes(body.status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Status harus Hadir, Izin, atau Sakit",
        });
      }

      payload.status = body.status;
    }

    const result = await absensiService.update(
      absensiId.trim(),
      payload
    );

    return res.status(200).json({
      success: true,
      message: "Informasi absensi berhasil diperbarui",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Menghapus catatan absensi berdasarkan ID.
 * DELETE /absensi/:id
 */
export const deleteAbsensi = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const absensiId = req.params.id;

    if (typeof absensiId !== "string" || !absensiId.trim()) {
      return res.status(400).json({
        success: false,
        message: "ID absensi tidak ditemukan atau tidak valid",
      });
    }

    await absensiService.delete(absensiId.trim());

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

// Alias fungsi hapus
export { deleteAbsensi as delete };

// Kumpulan fungsi controller absensi
export const absensiController = {
  getAll,
  getById,
  create,
  update,
  delete: deleteAbsensi,
};

export default absensiController;
