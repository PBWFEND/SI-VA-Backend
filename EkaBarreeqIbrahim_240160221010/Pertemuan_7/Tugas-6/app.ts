/**
 * Pertemuan 7 — Tugas 5: CRUD REST API Pola Service/Controller
 * Domain : E-Warung Kampus (resource: menu)
 * Nama   : Eka Barreeq Ibrahim
 * NIM    : 240160221010
 * Kelas  : SI-VA
 */

import express, { type Request, type Response } from "express";
export { prisma } from "./client.ts";
import { menuRoutes } from "./src/routes/menu.routes.ts";

const app = express();
app.disable("x-powered-by");

// Wajib didaftarkan sebelum route agar req.body ter-parse.
app.use(express.json());

// Logger request masuk.
app.use((request: Request, _response: Response, next: () => void) => {
  console.log(`[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`);
  next();
});

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "E-Warung Kampus API — Pertemuan 7 (Pola Service/Controller)",
    data: {
      author: "Eka Barreeq Ibrahim",
      nim: "240160221010",
      kelas: "SI-VA",
      resource: "menu",
      endpoints: [
        "GET /health",
        "GET /menu",
        "GET /menu/:id",
        "POST /menu",
        "PATCH /menu/:id",
        "DELETE /menu/:id",
      ],
    },
  });
});

app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({ success: true, message: "API berjalan", data: { status: "up" } });
});

app.use("/menu", menuRoutes);

// Middleware 404
app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

// Middleware error handler global (4 parameter)
app.use((error: Error, _request: Request, response: Response, _next: () => void) => {
  console.error("Kesalahan aplikasi:", error.message);
  response.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };