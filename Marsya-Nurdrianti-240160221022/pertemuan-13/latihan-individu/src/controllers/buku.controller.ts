import type { IncomingMessage, ServerResponse } from "node:http";
import { validationError } from "../errors/app-error.ts";
import {
  createBuku,
  deleteBuku,
  getBukuById,
  listBuku,
} from "../data/buku.store.ts";

function parseId(rawId: string): number {
  const id = Number(rawId);
  if (!rawId || rawId.trim() === "" || !Number.isInteger(id) || id <= 0) {
    throw validationError("ID buku harus berupa bilangan bulat positif", {
      field: "id",
    });
  }
  return id;
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    throw validationError("Request body tidak boleh kosong");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw validationError("Format JSON tidak valid");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw validationError("Request body harus berupa objek JSON");
  }
  return parsed as Record<string, unknown>;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function handleListBuku(
  url: URL,
  res: ServerResponse,
  requestId: string,
): void {
  const judulFilter = url.searchParams.get("judul") ?? undefined;
  const data = listBuku(judulFilter);
  sendJson(res, 200, {
    success: true,
    message: "Daftar buku berhasil diambil",
    total: data.length,
    data,
    requestId,
  });
}

export function handleGetBukuById(
  rawId: string,
  res: ServerResponse,
  requestId: string,
): void {
  const id = parseId(rawId);
  const data = getBukuById(id);
  sendJson(res, 200, {
    success: true,
    message: "Detail buku berhasil diambil",
    data,
    requestId,
  });
}

export async function handleCreateBuku(
  req: IncomingMessage,
  res: ServerResponse,
  requestId: string,
): Promise<void> {
  const body = await readJsonBody(req);
  const { judul, stok } = body;

  if (typeof judul !== "string" || judul.trim() === "") {
    throw validationError("Field 'judul' wajib diisi berupa string", {
      field: "judul",
    });
  }
  if (judul.trim().length > 100) {
    throw validationError("Field 'judul' maksimal 100 karakter", {
      field: "judul",
      maxLength: 100,
      actualLength: judul.trim().length,
    });
  }

  const stokValue = stok === undefined ? 0 : stok;
  if (
    typeof stokValue !== "number" ||
    !Number.isInteger(stokValue) ||
    stokValue < 0
  ) {
    throw validationError("Field 'stok' harus berupa bilangan bulat >= 0", {
      field: "stok",
      min: 0,
    });
  }

  const data = createBuku(judul, stokValue);
  sendJson(res, 201, {
    success: true,
    message: "Buku berhasil ditambahkan",
    data,
    requestId,
  });
}

export function handleDeleteBuku(rawId: string, res: ServerResponse): void {
  const id = parseId(rawId);
  deleteBuku(id);
  res.writeHead(204);
  res.end();
}
