import express, { type NextFunction, type Request, type Response } from "express";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";

export const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/buku", bukuRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});