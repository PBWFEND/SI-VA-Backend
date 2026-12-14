/**
 * Pertemuan 7 — Latihan: Rework Resource Pengguna dengan Pola Lapis
 * Struktur lapis:
 *   src/routes/pengguna.routes.ts
 *     └── src/controller/pengguna.controller.ts
 *           └── src/service/pengguna.service.ts
 *
 * Jalankan:
 *   npx prisma migrate dev --name init
 *   npx prisma generate
 *   node --experimental-strip-types latihan.ts
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";
import { penggunaRoutes } from "./src/routes/pengguna.routes.ts";

export { ambilDaftarPengguna, buatPengguna } from "./src/service/pengguna.service.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "API Latihan Pengguna — Pertemuan 7",
    data: {
      resource: "pengguna",
      endpoints: [
        "GET /pengguna",
        "GET /pengguna?nim=...",
        "POST /pengguna",
        "DELETE /pengguna/:nim",
      ],
    },
  });
});

app.use("/pengguna", penggunaRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

app.use((error: Error, _request: Request, response: Response, _next: () => void) => {
  console.error("Kesalahan aplikasi:", error.message);
  response.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

const port = Number(process.env.PORT_LATIHAN ?? 3009);

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
  console.log(`API Latihan Pengguna berjalan di http://localhost:${port}`);
});
