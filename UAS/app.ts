import express, { type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./client.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { notFoundError, validationError } from "./src/errors/app-error.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { validasiDataMenu } from "./src/validation/menu.validation.ts";

export const app = express();
app.disable("x-powered-by");
app.use(beriRequestId);
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: { status: "hidup" }, requestId: (req as RequestBerId).requestId ?? "-" });
});

app.get("/ready", async (req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  res.status(200).json({ success: true, data: { status: "siap" }, requestId: (req as RequestBerId).requestId ?? "-" });
});

app.get("/openapi.json", (_req: Request, res: Response) => { res.status(200).json(dokumenOpenAPI); });

app.get("/api/menu", async (req: Request, res: Response) => {
  const data = await prisma.menu.findMany({ orderBy: { id: "asc" } });
  res.status(200).json({ success: true, data, requestId: (req as RequestBerId).requestId ?? "-" });
});

app.get("/api/menu/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) throw validationError(["id harus bilangan bulat positif"]);
  const menu = await prisma.menu.findUnique({ where: { id } });
  if (!menu) throw notFoundError(`Menu id ${id} tidak ditemukan`);
  res.status(200).json({ success: true, data: menu, requestId: (req as RequestBerId).requestId ?? "-" });
});

app.post("/api/menu", async (req: Request, res: Response) => {
  const data = validasiDataMenu(req.body);
  const dibuat = await prisma.menu.create({ data });
  res.status(201).json({ success: true, data: dibuat, requestId: (req as RequestBerId).requestId ?? "-" });
});

app.delete("/api/menu/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) throw validationError(["id harus bilangan bulat positif"]);
  await prisma.menu.delete({ where: { id } });
  res.status(204).send();
});

app.use((req: Request, _res: Response, next) => {
  next(notFoundError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
});

app.use(errorHandler);
