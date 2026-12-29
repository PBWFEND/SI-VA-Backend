import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { loadConfig } from "./config.ts";
import {
  AppError,
  forbiddenError,
  notFoundError,
  unauthorizedError,
  validationError,
} from "./errors/app-error.ts";
import { logger } from "./logger.ts";

interface Buku {
  id: number;
  judul: string;
  penulis: string;
  stok: number;
}

const KOLEKSI_BUKU: Buku[] = [
  { id: 1, judul: "Pemrograman Backend TypeScript", penulis: "Tim Dosen", stok: 5 },
  { id: 2, judul: "Arsitektur REST API", penulis: "Marsya Nurdrianti", stok: 3 },
];

const TOKENS: Record<string, { email: string; role: "ADMIN" | "MAHASISWA" }> = {
  "token-admin-latihan": { email: "admin@example.com", role: "ADMIN" },
  "token-mahasiswa-latihan": { email: "mahasiswa@example.com", role: "MAHASISWA" },
};

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createLatihanServer(): http.Server {
  return http.createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const incomingId = req.headers["x-request-id"];
    const requestId =
      typeof incomingId === "string" && /^[\w.-]{1,100}$/.test(incomingId)
        ? incomingId
        : randomUUID();
    const started = process.hrtime.bigint();
    const method = req.method ?? "GET";
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const pathname = url.pathname;

    res.setHeader("X-Request-Id", requestId);
    res.on("finish", () => {
      const durationMs = Number((Number(process.hrtime.bigint() - started) / 1e6).toFixed(2));
      logger.info("http.request", {
        requestId,
        method,
        path: pathname,
        statusCode: res.statusCode,
        durationMs,
      });
    });

    try {
      // Contoh latihan terisolasi: GET /api/buku/:id
      const bukuMatch = pathname.match(/^\/api\/buku\/([^/]+)$/);
      if (method === "GET" && bukuMatch) {
        const rawId = bukuMatch[1] ?? "";
        const id = Number(rawId);
        if (!Number.isInteger(id) || id <= 0) {
          throw validationError({ id: "ID harus berupa bilangan bulat positif" });
        }

        logger.debug("buku.lookup", { requestId, id });
        const buku = KOLEKSI_BUKU.find((item) => item.id === id);
        if (!buku) {
          throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
        }

        sendJson(res, 200, {
          success: true,
          message: "Detail buku",
          data: buku,
          requestId,
        });
        return;
      }

      // Contoh latihan terisolasi: GET /api/admin (menguji 401 dan 403 FORBIDDEN)
      if (method === "GET" && pathname === "/api/admin") {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          throw unauthorizedError("Header Authorization Bearer wajib disertakan");
        }
        const token = authHeader.slice("Bearer ".length).trim();
        const user = TOKENS[token];
        if (!user) {
          logger.warn("auth.failed", { requestId, authorization: authHeader });
          throw unauthorizedError("Token tidak dikenali");
        }
        if (user.role !== "ADMIN") {
          throw forbiddenError();
        }

        sendJson(res, 200, {
          success: true,
          message: "Akses admin diizinkan",
          data: { email: user.email, role: user.role },
          requestId,
        });
        return;
      }

      // Health check sederhana
      if (method === "GET" && pathname === "/health") {
        sendJson(res, 200, { success: true, status: "ok", requestId });
        return;
      }

      throw notFoundError(`Endpoint ${method} ${pathname} tidak ditemukan`);
    } catch (err) {
      const error =
        err instanceof AppError
          ? err
          : new AppError("Terjadi kesalahan internal pada server", 500, "INTERNAL");

      const context: Record<string, unknown> = {
        requestId,
        method,
        path: pathname,
        statusCode: error.statusCode,
        code: error.code,
        errorName: err instanceof Error ? err.name : "UnknownError",
      };

      if (error.statusCode >= 500) logger.error("http.error", context);
      else logger.warn("http.error", context);

      const responseBody: Record<string, unknown> = {
        success: false,
        code: error.code,
        message: error.message,
        requestId,
      };
      if (error.details !== undefined) {
        responseBody.details = error.details;
      }

      sendJson(res, error.statusCode, responseBody);
    }
  });
}

function start(): void {
  const config = loadConfig();
  const server = createLatihanServer();

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.warn("server.shutdown.started", { signal });
    const forceTimer = setTimeout(() => {
      logger.error("server.shutdown.timeout", { timeoutMs: 5000 });
      process.exit(1);
    }, 5000);
    forceTimer.unref();

    server.close((error) => {
      clearTimeout(forceTimer);
      if (error) {
        logger.error("server.shutdown.failed", { message: error.message });
        process.exit(1);
      }
      logger.info("server.shutdown.completed", { signal });
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("uncaughtException", (error) => {
    logger.error("process.uncaught_exception", { name: error.name, message: error.message });
    shutdown("uncaughtException");
  });
  process.on("unhandledRejection", (reason) => {
    logger.error("process.unhandled_rejection", {
      reason: reason instanceof Error ? reason.message : String(reason),
    });
    shutdown("unhandledRejection");
  });

  server.listen(config.port, () => {
    logger.info("server.started", { port: config.port, logLevel: config.logLevel });
  });
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  start();
}
