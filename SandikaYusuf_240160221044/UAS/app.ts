import express, { type Request, type Response } from "express";
import {
  securityHeadersMiddleware,
  corsMiddleware,
  globalLimiter,
} from "./src/middleware/security.middleware.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { buatHealthRoutes } from "./src/routes/health.routes.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import authRouter from "./src/routes/auth.routes.ts";
import mahasiswaRouter from "./src/routes/mahasiswa.routes.ts";

const mulaiPada = Date.now();
const app = express();
app.disable("x-powered-by");

app.use(securityHeadersMiddleware);
app.use(beriRequestId);
app.use(catatAkses);
app.use(corsMiddleware);
app.use(globalLimiter);
app.use(express.json({ limit: "10kb" }));

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "UAS Final Project — Sistem Informasi Akademik / Manajemen Data Mahasiswa — Sandika Yusuf Permana (240160221044)",
  });
});

app.use(buatHealthRoutes(mulaiPada));
app.use(docsRoutes);
app.use("/auth", authRouter);
app.use("/mahasiswa", mahasiswaRouter);
app.use("/api/mahasiswa", mahasiswaRouter);

app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };
export default app;
