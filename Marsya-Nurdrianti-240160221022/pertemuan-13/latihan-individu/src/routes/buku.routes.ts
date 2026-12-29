import type { IncomingMessage, ServerResponse } from "node:http";
import { notFoundError } from "../errors/app-error.ts";
import {
  handleCreateBuku,
  handleDeleteBuku,
  handleGetBukuById,
  handleListBuku,
} from "../controllers/buku.controller.ts";

export async function dispatchBukuRoutes(
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
  requestId: string,
): Promise<boolean> {
  const method = req.method ?? "GET";
  const pathname = url.pathname;

  if (pathname === "/health" && method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ success: true, status: "ok", requestId }));
    return true;
  }

  if (pathname === "/api/buku") {
    if (method === "GET") {
      handleListBuku(url, res, requestId);
      return true;
    }
    if (method === "POST") {
      await handleCreateBuku(req, res, requestId);
      return true;
    }
  }

  const itemMatch = pathname.match(/^\/api\/buku\/([^/]+)$/);
  if (itemMatch) {
    const rawId = decodeURIComponent(itemMatch[1] ?? "");
    if (method === "GET") {
      handleGetBukuById(rawId, res, requestId);
      return true;
    }
    if (method === "DELETE") {
      handleDeleteBuku(rawId, res);
      return true;
    }
  }

  throw notFoundError(`Endpoint ${method} ${pathname} tidak ditemukan`);
}
