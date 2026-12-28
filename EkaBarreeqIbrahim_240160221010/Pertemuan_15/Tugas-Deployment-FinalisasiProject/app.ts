import express from "express";
import type { Konfigurasi } from "./src/config/env.ts";
import { buatHealthRoutes } from "./src/routes/health.routes.ts";
export const buatApp = (konfigurasi: Konfigurasi, mulaiPada: number = Date.now()) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  app.use(buatHealthRoutes(konfigurasi, mulaiPada));
  app.get("/api/menu", (_req, res) => {
    res.status(200).json({ success: true, data: [{ id: 1, nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 20 }, { id: 2, nama: "Es Teh Manis", kategori: "Minuman", harga: 5000, stok: 50 }] });
  });
  app.use((_req, res) => { res.status(404).json({ success: false, code: "NOT_FOUND", message: "Endpoint tidak ditemukan" }); });
  return app;
};
