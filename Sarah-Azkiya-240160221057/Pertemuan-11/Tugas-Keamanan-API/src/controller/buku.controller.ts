import type { Request, Response } from "express";
import { bukuService } from "../service/buku.service.ts";
import type { RequestWithValidatedQuery } from "../middleware/validation.middleware.ts";

const MAX_INT_32 = 2_147_483_647;

export const bukuController = {
  async list(req: Request, res: Response) {
    const filter = (req as RequestWithValidatedQuery).validatedBukuQuery ?? {};
    const daftar = await bukuService.findAll(filter);
    return res.status(200).json({
      success: true,
      message: "Daftar buku berhasil diambil",
      data: daftar,
    });
  },

  async detail(req: Request, res: Response) {
    const id = Number(req.params.id);
    const buku = await bukuService.findById(id);
    return res.status(200).json({
      success: true,
      message: "Detail buku berhasil diambil",
      data: buku,
    });
  },

  async create(req: Request, res: Response) {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Body request harus berupa objek JSON",
      });
    }

    const { judul, penulis, tahun, stok } = req.body as Record<string, unknown>;
    const errors: string[] = [];

    if (typeof judul !== "string" || judul.trim().length < 2) {
      errors.push("judul wajib berupa string dengan minimal 2 karakter");
    } else if (judul.trim().length > 100) {
      errors.push("judul maksimal 100 karakter");
    }

    if (typeof penulis !== "string" || penulis.trim().length === 0) {
      errors.push("penulis wajib berupa string non-kosong");
    } else if (penulis.trim().length > 80) {
      errors.push("penulis maksimal 80 karakter");
    }

    if (
      typeof tahun !== "number" ||
      !Number.isSafeInteger(tahun) ||
      tahun < 1000 ||
      tahun > 2100
    ) {
      errors.push("tahun wajib berupa bilangan bulat antara 1000 dan 2100");
    }

    let stokValid = 0;
    if (stok !== undefined) {
      if (
        typeof stok !== "number" ||
        !Number.isSafeInteger(stok) ||
        stok < 0 ||
        stok > MAX_INT_32
      ) {
        errors.push("stok harus berupa bilangan bulat non-negatif (0..2147483647)");
      } else {
        stokValid = stok;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validasi input buku gagal",
        details: errors,
      });
    }

    const buku = await bukuService.create({
      judul: (judul as string).trim(),
      penulis: (penulis as string).trim(),
      tahun: tahun as number,
      stok: stokValid,
    });

    return res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan",
      data: buku,
    });
  },

  async update(req: Request, res: Response) {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Body request harus berupa objek JSON",
      });
    }

    const body = req.body as Record<string, unknown>;
    const keys = Object.keys(body);
    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Minimal satu field harus dikirim untuk pembaruan",
      });
    }

    if ("id" in body) {
      return res.status(400).json({
        success: false,
        message: "Field id tidak diperbolehkan diubah",
      });
    }

    const errors: string[] = [];
    const dataUpdate: Record<string, string | number> = {};

    if (body.judul !== undefined) {
      if (typeof body.judul !== "string" || body.judul.trim().length < 2 || body.judul.trim().length > 100) {
        errors.push("judul harus berupa string 2-100 karakter");
      } else {
        dataUpdate.judul = body.judul.trim();
      }
    }

    if (body.penulis !== undefined) {
      if (typeof body.penulis !== "string" || body.penulis.trim().length === 0 || body.penulis.trim().length > 80) {
        errors.push("penulis harus berupa string 1-80 karakter");
      } else {
        dataUpdate.penulis = body.penulis.trim();
      }
    }

    if (body.tahun !== undefined) {
      if (
        typeof body.tahun !== "number" ||
        !Number.isSafeInteger(body.tahun) ||
        body.tahun < 1000 ||
        body.tahun > 2100
      ) {
        errors.push("tahun harus berupa bilangan bulat antara 1000 dan 2100");
      } else {
        dataUpdate.tahun = body.tahun;
      }
    }

    if (body.stok !== undefined) {
      if (
        typeof body.stok !== "number" ||
        !Number.isSafeInteger(body.stok) ||
        body.stok < 0 ||
        body.stok > MAX_INT_32
      ) {
        errors.push("stok harus berupa bilangan bulat non-negatif (0..2147483647)");
      } else {
        dataUpdate.stok = body.stok;
      }
    }

    if (errors.length > 0 || Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Validasi pembaruan buku gagal",
        details: errors.length > 0 ? errors : ["Tidak ada field valid yang diperbarui"],
      });
    }

    const id = Number(req.params.id);
    const updated = await bukuService.update(id, dataUpdate);
    return res.status(200).json({
      success: true,
      message: "Buku berhasil diperbarui",
      data: updated,
    });
  },

  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    await bukuService.delete(id);
    return res.status(204).send();
  },
};
