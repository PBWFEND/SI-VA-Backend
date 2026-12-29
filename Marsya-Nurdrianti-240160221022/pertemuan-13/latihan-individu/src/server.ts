import http from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { AppError } from "./errors/app-error.ts";
import { dispatchBukuRoutes } from "./routes/buku.routes.ts";

export function createBukuServer(): http.Server {
  return http.createServer(async (req, res) => {
    const incomingId = req.headers["x-request-id"];
    const requestId =
      typeof incomingId === "string" && /^[\w.-]{1,100}$/.test(incomingId)
        ? incomingId
        : randomUUID();
    res.setHeader("X-Request-Id", requestId);

    const url = new URL(req.url ?? "/", "http://127.0.0.1");

    try {
      await dispatchBukuRoutes(req, res, url, requestId);
    } catch (err) {
      const error =
        err instanceof AppError
          ? err
          : new AppError(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");

      const payload: Record<string, unknown> = {
        success: false,
        code: error.code,
        message: error.message,
        requestId,
      };
      if (error.details !== undefined) {
        payload.details = error.details;
      }

      res.writeHead(error.statusCode, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify(payload));
    }
  });
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  const port = Number(process.env.PORT ?? 3000);
  const server = createBukuServer();
  server.listen(port, () => {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "info",
        event: "server.started",
        port,
      }),
    );
  });
}
