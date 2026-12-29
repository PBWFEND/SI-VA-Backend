import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";
import absensiRouter from "./routes/absensi.routes.ts";
import { requestContext, notFound, errorHandler } from "./middleware.ts";

const app = express();
app.disable("x-powered-by");
app.use(requestContext);
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req: Request, res: Response) => res.status(200).json({
  success: true,
  message: "REST API Sistem Informasi Absensi Mahasiswa berjalan",
  author: "Marsya Nurdrianti (240160221022)",
  kelas: "SI-VA",
}));

// Liveness: memastikan proses HTTP masih hidup, tanpa bergantung pada database.
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "API dan database terhubung",
    });
  } catch (error) {
    console.error("ERROR HEALTH DATABASE:", error);

    return res.status(503).json({
      success: false,
      message: "Database tidak tersedia",
    });
  }
});
// Readiness: hanya siap menerima traffic jika database dapat diakses.
app.get("/ready", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: "ready", database: "connected" });
  } catch {
    return res.status(503).json({ status: "not_ready", database: "unavailable" });
  }
});

app.use("/api/absensi", absensiRouter);
app.use("/absensi", absensiRouter);
app.use(notFound);
app.use(errorHandler);

export { app };
export default app;
