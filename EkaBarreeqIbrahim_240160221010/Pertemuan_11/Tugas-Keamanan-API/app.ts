import express, { type Request, type Response } from "express";
export { prisma } from "./client.ts";
import { prisma } from "./client.ts";
import { beriRequestId, corsTerbatas, pembatasiKetat, pembatasiRequest, securityHeaders, type RequestBerId } from "./src/middleware/security.middleware.ts";
import { validasiQueryMenu } from "./src/middleware/validation.middleware.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";
import { menuRoutes } from "./src/routes/menu.routes.ts";
import { pesananRoutes } from "./src/routes/pesanan.routes.ts";

const app = express();
app.disable("x-powered-by");

app.use(securityHeaders);
app.use(beriRequestId);
app.use(corsTerbatas);
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.use((request: Request, _response: Response, next: () => void) => {
  const id = (request as RequestBerId).requestId ?? "-";
  console.log(`[${new Date().toISOString()}] [${id}] ${request.method} ${request.originalUrl}`);
  next();
});

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "E-Warung Kampus API — Pertemuan 11 (Hardened Security)",
    data: { author: "Eka Barreeq Ibrahim", nim: "240160221010", kelas: "SI-VA" },
  });
});

app.get("/health", async (_request: Request, response: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  response.status(200).json({ success: true, message: "API dan database berjalan", data: { status: "up" } });
});

app.use("/auth", pembatasiKetat, authRoutes);
app.use("/protected", protectedRoutes);
app.get("/menu", validasiQueryMenu);
app.use("/menu", menuRoutes);
app.use("/pesanan", pesananRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((error: Error & { type?: string }, request: Request, response: Response, _next: () => void) => {
  const id = (request as RequestBerId).requestId ?? "-";
  if (error.type === "entity.parse.failed") {
    response.status(400).json({ success: false, message: "Format JSON tidak valid" });
    return;
  }
  if (error.type === "entity.too.large") {
    response.status(413).json({ success: false, message: "Ukuran body melebihi batas 100 KB" });
    return;
  }
  console.error(`[${id}] Kesalahan aplikasi:`, error.message);
  response.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };
