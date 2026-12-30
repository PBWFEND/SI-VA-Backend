import { randomUUID } from "node:crypto";
import express, { type Request, type Response, type NextFunction } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { openApiSpec } from "./src/docs/openapi.ts";

export interface BukuP14 {
  id: number;
  judul: string;
  penulis: string;
  stok: number;
  penerbit?: string;
}

const dataBuku: BukuP14[] = [];
let seq = 1;

export const resetBukuP14 = () => {
  dataBuku.length = 0;
  seq = 1;
};

interface ReqId extends Request {
  requestId?: string;
}

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use((req: ReqId, res: Response, next: NextFunction) => {
  const id = randomUUID();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
});

app.get("/openapi.json", (_req: Request, res: Response) => {
  res.status(200).json(openApiSpec);
});

app.get("/docs", (_req: Request, res: Response) => {
  res.status(200).type("html").send(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Dokumentasi API P14</title></head><body><h1>${openApiSpec.info.title}</h1><p>Spesifikasi JSON tersedia di <a href="/openapi.json">/openapi.json</a>.</p></body></html>`);
});

app.get("/api/buku", (req: Request, res: Response) => {
  const q = typeof req.query.judul === "string" ? req.query.judul.trim().toLowerCase() : "";
  const list = q ? dataBuku.filter((b) => b.judul.toLowerCase().includes(q)) : dataBuku;
  res.status(200).json({ success: true, total: list.length, data: list });
});

app.post("/api/buku", (req: ReqId, res: Response) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const details: string[] = [];
  if (typeof b.judul !== "string" || b.judul.trim().length < 3 || b.judul.trim().length > 100) details.push("judul wajib 3..100 karakter");
  if (typeof b.penulis !== "string" || b.penulis.trim().length < 2) details.push("penulis wajib >= 2 karakter");
  if (typeof b.stok !== "number" || !Number.isInteger(b.stok) || b.stok < 0) details.push("stok wajib integer >= 0");
  if (b.penerbit !== undefined && (typeof b.penerbit !== "string" || b.penerbit.trim().length < 2)) details.push("penerbit opsional minimal 2 karakter");

  if (details.length > 0) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Validasi gagal", details, requestId: req.requestId });
    return;
  }
  const created: BukuP14 = {
    id: seq++,
    judul: (b.judul as string).trim(),
    penulis: (b.penulis as string).trim(),
    stok: b.stok as number,
    ...(typeof b.penerbit === "string" ? { penerbit: b.penerbit.trim() } : {}),
  };
  dataBuku.push(created);
  res.status(201).json({ success: true, data: created });
});

app.get("/api/buku/:id", (req: ReqId, res: Response) => {
  const found = dataBuku.find((b) => b.id === Number(req.params.id));
  if (!found) {
    res.status(404).json({ success: false, code: "NOT_FOUND", message: "Buku tidak ditemukan", requestId: req.requestId });
    return;
  }
  res.status(200).json({ success: true, data: found });
});

export { app };
export default app;
