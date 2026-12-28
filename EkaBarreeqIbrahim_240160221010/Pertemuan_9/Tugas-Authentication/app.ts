/**
 * Pertemuan 9 — Integrasi Authentication ke Mini Project UTS E-Warung Kampus
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import express, { type Request, type Response } from "express";
export { prisma } from "./client.ts";
import { prisma } from "./client.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { menuRoutes } from "./src/routes/menu.routes.ts";
import { pesananRoutes } from "./src/routes/pesanan.routes.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.use((request: Request, _response: Response, next: () => void) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "E-Warung Kampus API — Pertemuan 9 (Authentication & Password Hashing)",
    data: {
      author: "Eka Barreeq Ibrahim",
      nim: "240160221010",
      kelas: "SI-VA",
      endpoints: [
        "GET /health",
        "POST /auth/register",
        "POST /auth/login",
        "GET /menu",
        "POST /menu",
        "GET /pesanan",
        "POST /pesanan",
      ],
    },
  });
});

app.get("/health", async (_request: Request, response: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  response.status(200).json({ success: true, message: "API dan database berjalan", data: { status: "up" } });
});

app.use("/auth", authRoutes);
app.use("/menu", menuRoutes);
app.use("/pesanan", pesananRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((error: Error, _request: Request, response: Response, _next: () => void) => {
  console.error("Kesalahan aplikasi:", error.message);
  response.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };