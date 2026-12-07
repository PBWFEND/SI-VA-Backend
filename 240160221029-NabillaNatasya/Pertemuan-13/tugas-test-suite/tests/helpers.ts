/**
 * Pertemuan 13 — Helper test suite terisolasi.
 * - Menggunakan file SQLite test per worker (prisma/test-<pid>.db) agar prisma/dev.db aman
 *   dan eksekusi test paralel di node:test tetap deterministik.
 * - Menggunakan app.listen(0, "127.0.0.1") + fetch, serta fallback otomatis ke Named Pipe
 *   jika environment memblokir loopback TCP (EACCES).
 */

import Database from "better-sqlite3";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import { resolve } from "node:path";

const akarProyek = resolve(import.meta.dirname, "..");
const dbTestPath = resolve(akarProyek, `prisma/test-${process.pid}-${Date.now()}.db`);

const siapkanSchemaTest = () => {
  const db = new Database(dbTestPath);
  const migrationsDir = resolve(akarProyek, "prisma/migrations");
  const folders = readdirSync(migrationsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const folder of folders) {
    const sqlPath = resolve(migrationsDir, folder, "migration.sql");
    const sql = readFileSync(sqlPath, "utf8");
    db.exec(sql);
  }
  db.close();
};

siapkanSchemaTest();

process.env["NODE_ENV"] = "test";
process.env["LOG_LEVEL"] = "error";
process.env["DATABASE_URL"] = `file:${dbTestPath.replace(/\\/g, "/")}`;
process.env["JWT_SECRET"] =
  process.env["JWT_SECRET"] || "nabilla-natasya-pertemuan-13-test-secret-key-2026-min32";

const { createApp } = await import("../app.ts");
const { prisma } = await import("../src/config/client.ts");
const { buatToken } = await import("../src/service/token.service.ts");

export { prisma, buatToken };

export interface HasilRespons {
  status: number;
  headers: Record<string, string>;
  text: string;
  json: Record<string, unknown> | null;
}

const kirimViaPipe = (
  socketPath: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {}
): Promise<HasilRespons> =>
  new Promise((resolveReq, reject) => {
    const payload =
      body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body);
    const req = http.request(
      {
        socketPath,
        method,
        path,
        headers: {
          ...(payload !== undefined
            ? { "content-type": "application/json", "content-length": String(Buffer.byteLength(payload)) }
            : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          const normHeaders: Record<string, string> = {};
          for (const [k, v] of Object.entries(res.headers)) {
            if (typeof v === "string") normHeaders[k.toLowerCase()] = v;
            else if (Array.isArray(v)) normHeaders[k.toLowerCase()] = v.join(", ");
          }
          let json: Record<string, unknown> | null = null;
          if (text.trim().length > 0) {
            try {
              json = JSON.parse(text) as Record<string, unknown>;
            } catch {
              json = null;
            }
          }
          resolveReq({ status: res.statusCode ?? 0, headers: normHeaders, text, json });
        });
      }
    );
    req.on("error", reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });

export interface ServerUji {
  kirim: (
    method: string,
    path: string,
    body?: unknown,
    headers?: Record<string, string>
  ) => Promise<HasilRespons>;
  tutup: () => Promise<void>;
}

export const mulaiServerUji = async (): Promise<ServerUji> => {
  const app = createApp({ enableRateLimit: false, enableAccessLog: false });
  const tcpServer = http.createServer(app);

  await new Promise<void>((resolveListen) => tcpServer.listen(0, "127.0.0.1", resolveListen));
  const alamat = tcpServer.address();
  const baseUrl =
    alamat && typeof alamat === "object" ? `http://127.0.0.1:${alamat.port}` : "http://127.0.0.1:0";

  let gunakanPipe = false;
  try {
    await fetch(`${baseUrl}/api/health`);
  } catch (err) {
    const code = (err as { cause?: { code?: string }; code?: string })?.cause?.code ?? (err as { code?: string })?.code;
    if (code === "EACCES") {
      gunakanPipe = true;
    } else {
      throw err;
    }
  }

  if (!gunakanPipe) {
    return {
      kirim: async (method, path, body, headers = {}) => {
        const payload =
          body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body);
        const res = await fetch(`${baseUrl}${path}`, {
          method,
          headers: {
            ...(payload !== undefined ? { "content-type": "application/json" } : {}),
            ...headers,
          },
          body: payload,
        });
        const text = await res.text();
        const normHeaders: Record<string, string> = {};
        res.headers.forEach((v, k) => {
          normHeaders[k.toLowerCase()] = v;
        });
        let json: Record<string, unknown> | null = null;
        if (text.trim().length > 0) {
          try {
            json = JSON.parse(text) as Record<string, unknown>;
          } catch {
            json = null;
          }
        }
        return { status: res.status, headers: normHeaders, text, json };
      },
      tutup: () => new Promise<void>((resolveClose) => tcpServer.close(() => resolveClose())),
    };
  }

  await new Promise<void>((resolveClose) => tcpServer.close(() => resolveClose()));
  const pipePath = `\\\\.\\pipe\\p13-test-${process.pid}-${Date.now()}`;
  const pipeServer = http.createServer(app);
  await new Promise<void>((resolveListen) => pipeServer.listen(pipePath, resolveListen));

  return {
    kirim: (method, path, body, headers = {}) => kirimViaPipe(pipePath, method, path, body, headers),
    tutup: () => new Promise<void>((resolveClose) => pipeServer.close(() => resolveClose())),
  };
};

export const bersihkanDatabase = async () => {
  await prisma.absensi.deleteMany();
  await prisma.pengguna.deleteMany();
};

export const tutupDatabaseUji = async () => {
  await prisma.$disconnect();
  rmSync(dbTestPath, { force: true });
};
