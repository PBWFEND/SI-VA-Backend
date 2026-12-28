/**
 * UTS Mini Project — Controller Layer: Pesanan (E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import type { Request, Response } from "express";
import * as pesananService from "../service/pesanan.service.ts";

const ALLOWED_STATUS = ["menunggu", "diproses", "selesai", "batal"];

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details ? { details } : {}) });
};

const bacaIdDariUrl = (idRaw: string | string[] | undefined): number | null => {
  if (typeof idRaw !== "string" || !/^\d+$/.test(idRaw)) return null;
  const id = Number(idRaw);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return id;
};

export const handlerDaftarPesanan = async (request: Request, response: Response) => {
  const statusRaw = request.query.status;
  const status = typeof statusRaw === "string" && statusRaw.trim() !== ""
    ? statusRaw.trim().toLowerCase()
    : undefined;

  if (status !== undefined && !ALLOWED_STATUS.includes(status)) {
    return sendError(response, 400, `Filter status harus salah satu dari: ${ALLOWED_STATUS.join(", ")}`);
  }

  const data = await pesananService.ambilDaftarPesanan(status);
  return sendSuccess(response, 200, "Daftar pesanan berhasil diambil", {
    total: data.length,
    data,
  });
};

export const handlerDetailPesanan = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const item = await pesananService.ambilPesanan(id);
  if (!item) {
    return sendError(response, 404, "Pesanan tidak ditemukan");
  }

  return sendSuccess(response, 200, "Detail pesanan berhasil diambil", item);
};

export const handlerCreatePesanan = async (request: Request, response: Response) => {
  const body = (request.body ?? {}) as Record<string, unknown>;
  const { menuId, namaPemesan, jumlah } = body;

  const errors: string[] = [];
  if (typeof menuId !== "number" || !Number.isInteger(menuId) || menuId < 1) {
    errors.push("Field menuId wajib berupa bilangan bulat positif");
  }
  if (typeof namaPemesan !== "string" || namaPemesan.trim().length < 2) {
    errors.push("Field namaPemesan wajib diisi (minimal 2 karakter)");
  }
  if (typeof jumlah !== "number" || !Number.isInteger(jumlah) || jumlah < 1 || jumlah > 100) {
    errors.push("Field jumlah wajib berupa bilangan bulat 1-100");
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Data pesanan tidak valid", errors);
  }

  const hasil = await pesananService.buatPesanan({
    menuId: menuId as number,
    namaPemesan: (namaPemesan as string).trim(),
    jumlah: jumlah as number,
  });

  if ("error" in hasil) {
    if (hasil.error === "MENU_NOT_FOUND") {
      return sendError(response, 404, "Menu yang dipesan tidak ditemukan");
    }
    return sendError(response, 409, `Stok menu tidak mencukupi (tersisa ${hasil.stok})`);
  }

  return sendSuccess(response, 201, "Pesanan berhasil dibuat", hasil.pesanan);
};

export const handlerPatchStatusPesanan = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const ada = await pesananService.ambilPesanan(id);
  if (!ada) {
    return sendError(response, 404, "Pesanan tidak ditemukan");
  }

  const body = (request.body ?? {}) as Record<string, unknown>;
  const { status } = body;
  if (typeof status !== "string" || !ALLOWED_STATUS.includes(status.trim().toLowerCase())) {
    return sendError(response, 400, `Field status wajib salah satu dari: ${ALLOWED_STATUS.join(", ")}`);
  }

  const diperbarui = await pesananService.perbaruiStatusPesanan(id, status.trim().toLowerCase());
  return sendSuccess(response, 200, "Status pesanan berhasil diperbarui", diperbarui);
};

export const handlerDeletePesanan = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  if (id === null) {
    return sendError(response, 400, "Parameter id harus berupa bilangan bulat positif");
  }

  const ada = await pesananService.ambilPesanan(id);
  if (!ada) {
    return sendError(response, 404, "Pesanan tidak ditemukan");
  }

  await pesananService.hapusPesanan(id);
  return response.status(204).send();
};