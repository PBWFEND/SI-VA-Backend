import express, { type Response, type NextFunction } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { requestContext, type ContextRequest } from "./src/middleware/request-context.middleware.ts";
import { notFoundError, forbiddenError, conflictError, validationError } from "./src/errors/app-error.ts";
import { errorHandler } from "./src/errors/error-handler.ts";

const bukuData = [{ id: 1, judul: "Arsitektur Backend", penulis: "Faishal", stok: 3 }];

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use(requestContext);

app.get("/health", (_req: ContextRequest, res: Response) => {
  res.status(200).json({ success: true, data: { status: "up" } });
});

app.get("/api/buku", (_req: ContextRequest, res: Response) => {
  res.status(200).json({ success: true, data: bukuData });
});

// Latihan Individu §17.1: GET /api/buku/:id memakai AppError NOT_FOUND
app.get("/api/buku/:id", (req: ContextRequest, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    next(validationError("ID buku harus berupa bilangan bulat positif"));
    return;
  }
  const found = bukuData.find((b) => b.id === id);
  if (!found) {
    next(notFoundError(`Buku dengan ID ${id} tidak ditemukan`));
    return;
  }
  res.status(200).json({ success: true, data: found });
});

// Latihan Individu §17.2: Demonstrasi kode error FORBIDDEN
app.get("/api/admin-only", (_req: ContextRequest, _res: Response, next: NextFunction) => {
  next(forbiddenError("Hanya administrator yang boleh mengakses resource ini"));
});

app.post("/api/buku", (req: ContextRequest, res: Response, next: NextFunction) => {
  const { judul } = (req.body ?? {}) as { judul?: string };
  if (!judul || typeof judul !== "string") {
    next(validationError("Field 'judul' wajib diisi"));
    return;
  }
  if (bukuData.some((b) => b.judul.toLowerCase() === judul.trim().toLowerCase())) {
    next(conflictError("Judul buku sudah terdaftar"));
    return;
  }
  res.status(201).json({ success: true, data: { id: bukuData.length + 1, judul: judul.trim() } });
});

app.use((_req: ContextRequest, _res: Response, next: NextFunction) => {
  next(notFoundError("Endpoint tidak ditemukan"));
});

app.use(errorHandler);

export { app };
export default app;
