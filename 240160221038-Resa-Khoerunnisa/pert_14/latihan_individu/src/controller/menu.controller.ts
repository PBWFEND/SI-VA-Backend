
import type { Request, Response, NextFunction } from "express";
import * as menuService from "../service/menu.service.ts";

export const getAllMenu = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const nama =
      typeof req.query.nama === "string" ? req.query.nama.trim() : undefined;

    const data = await menuService.getAllMenu(nama);

    res.status(200).json({
      success: true,
      message: "Daftar menu berhasil diambil",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getMenuById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "ID tidak valid",
      });
      return;
    }

    const data = await menuService.getMenuById(id);

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Menu berhasil ditemukan",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createMenu = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { nama, kategori, harga, stok, tersedia } = req.body;

    if (
      typeof nama !== "string" ||
      nama.trim().length < 3 ||
      nama.trim().length > 100 ||
      typeof kategori !== "string" ||
      kategori.trim() === "" ||
      typeof harga !== "number" ||
      !Number.isInteger(harga) ||
      harga <= 0 ||
      typeof stok !== "number" ||
      !Number.isInteger(stok) ||
      stok < 0 ||
      (tersedia !== undefined && typeof tersedia !== "boolean")
    ) {
      res.status(400).json({
        success: false,
        message: "Data menu tidak valid",
      });
      return;
    }

    const data = await menuService.createMenu({
      nama: nama.trim(),
      kategori: kategori.trim(),
      harga,
      stok,
      tersedia,
    });

    res.status(201).json({
      success: true,
      message: "Menu berhasil ditambahkan",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMenu = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "ID menu tidak valid",
      });
      return;
    }

    const { nama, kategori, harga, stok, tersedia } = req.body;

    if (
      Object.keys(req.body).length === 0 ||
      (nama !== undefined &&
        (typeof nama !== "string" ||
          nama.trim().length < 3 ||
          nama.trim().length > 100)) ||
      (kategori !== undefined &&
        (typeof kategori !== "string" || kategori.trim() === "")) ||
      (harga !== undefined &&
        (typeof harga !== "number" ||
          !Number.isInteger(harga) ||
          harga <= 0)) ||
      (stok !== undefined &&
        (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0)) ||
      (tersedia !== undefined && typeof tersedia !== "boolean")
    ) {
      res.status(400).json({
        success: false,
        message: "Nama menu tidak valid",
      });
      return;
    }

    const menu = await menuService.getMenuById(id);

    if (!menu) {
      res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
      return;
    }

    const data = await menuService.updateMenu(id, {
      ...(nama !== undefined && { nama: nama.trim() }),
      ...(kategori !== undefined && { kategori: kategori.trim() }),
      ...(harga !== undefined && { harga }),
      ...(stok !== undefined && { stok }),
      ...(tersedia !== undefined && { tersedia }),
    });

    res.status(200).json({
      success: true,
      message: "Menu berhasil diperbarui",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMenu = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "ID tidak valid",
      });
      return;
    }

    const menu = await menuService.getMenuById(id);

    if (!menu) {
      res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
      return;
    }

    await menuService.deleteMenu(id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
