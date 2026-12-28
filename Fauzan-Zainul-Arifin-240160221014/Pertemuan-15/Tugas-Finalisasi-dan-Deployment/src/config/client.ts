import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { ambilKonfigurasi } from "./env.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Saat berjalan dari src/config/client.ts -> naik 2 tingkat.
// Saat berjalan dari dist/src/config/client.js -> naik 3 tingkat.
const projectRoot = path.basename(path.resolve(__dirname, "../..")) === "dist"
  ? path.resolve(__dirname, "../../..")
  : path.resolve(__dirname, "../..");

const cfg = ambilKonfigurasi();
let dbUrl = cfg.databaseUrl;
if (dbUrl.startsWith("file:./")) {
  const relativePart = dbUrl.replace(/^file:\.?\/?/, "");
  const absoluteDbPath = path.resolve(projectRoot, relativePart).replace(/\\/g, "/");
  dbUrl = `file:${absoluteDbPath}`;
}

const adapter = new PrismaBetterSqlite3({
  url: dbUrl,
});

export const prisma = new PrismaClient({ adapter });
export default prisma;
