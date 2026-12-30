/**
 * Pertemuan 11 — Aplikasi Express dengan Lapisan Keamanan API.
 */

import express, { type Request, type Response, type NextFunction } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { securityHeaders, selectiveCors, createRateLimiter } from "./src/middleware/security.middleware.ts";
import { validasiBuku } from "./src/middleware/validation.middleware.ts";

export interface BukuRecord {
  id: number;
  judul: string;
  penulis: string;
  stok: number;
}

const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const globalLimiter = createRateLimiter({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000),
  max: Number(process.env.RATE_LIMIT_MAX ?? 100),
  keyPrefix: "global",
});

// Rate limit lebih ketat khusus POST /api/buku (Latihan Individu §19.1)
const postBukuLimiter = createRateLimiter({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000),
  max: Number(process.env.RATE_LIMIT_POST_BUKU_MAX ?? 3),
  keyPrefix: "post-buku",
});

const bukuStore: BukuRecord[] = [];
let nextId = 1;

export const resetSecurityState = () => {
  bukuStore.length = 0;
  nextId = 1;
  globalLimiter.reset();
  postBukuLimiter.reset();
};

const app = express();
app.disable("x-powered-by");
app.use(securityHeaders);
app.use(selectiveCors(allowedOrigins));
app.use(globalLimiter);
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ success: true, data: { status: "up" } });
});

app.get("/api/buku", (req: Request, res: Response) => {
  const q = typeof req.query.judul === "string" ? req.query.judul.trim().toLowerCase() : "";
  const data = q ? bukuStore.filter((b) => b.judul.toLowerCase().includes(q)) : bukuStore;
  res.status(200).json({ success: true, total: data.length, data });
});

app.post("/api/buku", postBukuLimiter, (req: Request, res: Response) => {
  const { data, errors } = validasiBuku(req.body);
  if (errors.length > 0 || !data) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Validasi gagal", errors });
    return;
  }
  const created: BukuRecord = { id: nextId++, ...data };
  bukuStore.push(created);
  res.status(201).json({ success: true, data: created });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, code: "NOT_FOUND", message: "Endpoint tidak ditemukan" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (typeof err === "object" && err !== null && "type" in err && (err as { type?: string }).type === "entity.too.large") {
    res.status(413).json({ success: false, code: "PAYLOAD_TOO_LARGE", message: "Ukuran body melebihi batas 10kb" });
    return;
  }
  if (err instanceof SyntaxError && typeof err === "object" && err !== null && "body" in err) {
    res.status(400).json({ success: false, code: "BAD_REQUEST", message: "Format JSON tidak valid" });
    return;
  }
  res.status(500).json({ success: false, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server" });
});

export { app };
export default app;
