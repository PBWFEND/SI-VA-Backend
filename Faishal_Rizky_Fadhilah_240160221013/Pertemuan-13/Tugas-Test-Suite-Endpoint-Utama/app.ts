import { randomUUID } from "node:crypto";
import express, { type Request, type Response, type NextFunction } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { validasiBukuBaru } from "./src/validation/buku.validation.ts";

export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  stok: number;
}

const store: Buku[] = [];
let nextId = 1;

export const resetStore = () => {
  store.length = 0;
  nextId = 1;
};

interface ReqWithId extends Request {
  requestId?: string;
}

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use((req: ReqWithId, res: Response, next: NextFunction) => {
  const id = randomUUID();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
});

app.get("/api/buku", (req: ReqWithId, res: Response) => {
  const judul = typeof req.query.judul === "string" ? req.query.judul.trim().toLowerCase() : "";
  const data = judul ? store.filter((b) => b.judul.toLowerCase().includes(judul)) : store;
  res.status(200).json({ success: true, total: data.length, data });
});

app.get("/api/buku/:id", (req: ReqWithId, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "ID tidak valid", details: ["ID harus bilangan bulat positif"], requestId: req.requestId });
    return;
  }
  const found = store.find((b) => b.id === id);
  if (!found) {
    res.status(404).json({ success: false, code: "NOT_FOUND", message: "Buku tidak ditemukan", requestId: req.requestId });
    return;
  }
  res.status(200).json({ success: true, data: found });
});

app.post("/api/buku", (req: ReqWithId, res: Response) => {
  const { data, details } = validasiBukuBaru(req.body);
  if (details.length > 0 || !data) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Validasi gagal", details, requestId: req.requestId });
    return;
  }
  if (store.some((b) => b.judul.toLowerCase() === data.judul.toLowerCase())) {
    res.status(409).json({ success: false, code: "CONFLICT", message: "Judul buku sudah ada", requestId: req.requestId });
    return;
  }
  const created: Buku = { id: nextId++, ...data };
  store.push(created);
  res.status(201).json({ success: true, data: created });
});

// Latihan Individu §19.1: DELETE /api/buku/:id -> 204 / 404
app.delete("/api/buku/:id", (req: ReqWithId, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "ID tidak valid", details: ["ID harus bilangan bulat positif"], requestId: req.requestId });
    return;
  }
  const idx = store.findIndex((b) => b.id === id);
  if (idx === -1) {
    res.status(404).json({ success: false, code: "NOT_FOUND", message: "Buku tidak ditemukan", requestId: req.requestId });
    return;
  }
  store.splice(idx, 1);
  res.status(204).send();
});

export { app };
export default app;
