import express, { type Request, type Response } from "express";
import { ambilKonfigurasi } from "./src/config/env.ts";

export const mulaiPada = Date.now();
export const app = express();
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "hidup", uptimeDetik: Math.floor((Date.now() - mulaiPada) / 1000) });
});

app.get("/ready", (_req: Request, res: Response) => {
  const cfg = ambilKonfigurasi();
  res.status(200).json({
    status: "siap",
    versi: cfg.versi,
    lingkungan: cfg.lingkungan,
  });
});

// Endpoint delay khusus pengujian SIGTERM (nonaktif secara default di production)
if (process.env.ENABLE_TEST_DELAY === "true") {
  app.get("/__delay", (_req: Request, res: Response) => {
    setTimeout(() => {
      res.status(200).json({ ok: true, pesan: "request lambat selesai" });
    }, 600);
  });
}
