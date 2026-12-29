import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";
import absensiRouter from "./routes/absensi.routes.ts";
import { requestContext, notFound, errorHandler } from "./middleware.ts";
import docsRouter from "./docs/docs.routes.ts";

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

app.get("/api/health", async (_req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  return res.status(200).json({ success: true, message: "API dan database terhubung" });
});

app.use(docsRouter);
app.use("/api/absensi", absensiRouter);
app.use("/absensi", absensiRouter);
app.use(notFound);
app.use(errorHandler);

export { app };
export default app;
