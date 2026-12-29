import express, { type Request, type Response, type NextFunction } from "express";
import {
  beriRequestId,
  corsTerbatas,
  pembatasiRequest,
  securityHeaders,
  type RequestBerId,
} from "./src/middleware/security.middleware.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
const app = express();
app.disable("x-powered-by");

// 1. Lapisan keamanan awal (Header, CORS, Rate Limit)
app.use(beriRequestId);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(pembatasiRequest);

// 2. Pembatasan ukuran body JSON (mencegah payload bomb / DoS memori)
app.use(express.json({ limit: "100kb" }));

// 3. Route aplikasi
app.use("/auth", authRoutes);
app.use("/buku", bukuRoutes);

// 4. Handler 404 untuk path yang tidak terdaftar
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

// 5. Global Error Handler (Mencegah kebocoran detail internal ke client)
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const reqId = (req as RequestBerId).requestId ?? "-";
  const tipeError = (err as Error & { type?: string }).type;

  if (tipeError === "entity.parse.failed") {
    res.status(400).json({ success: false, message: "Format JSON pada body tidak valid" });
    return;
  }
  if (tipeError === "entity.too.large") {
    res.status(413).json({ success: false, message: "Ukuran body melebihi batas maksimal 100kb" });
    return;
  }

  // Detail error lengkap hanya dicatat di log server, TIDAK dikirim ke client
  console.error(`[${reqId}] Internal Error:`, err);
  res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
    requestId: reqId,
  });
});

export { app };