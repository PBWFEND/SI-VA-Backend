import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../generated/client.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveDatabaseUrl(rawUrl: string | undefined): string {
  const value = rawUrl?.trim() || "file:./prisma/uas.db";
  if (!value.startsWith("file:")) {
    throw new Error("DATABASE_URL harus menggunakan SQLite dengan awalan file:");
  }

  const filePart = value.slice("file:".length);
  if (path.isAbsolute(filePart)) {
    return `file:${filePart.replace(/\\/g, "/")}`;
  }

  // Resolve relative path from UAS project root (supports both src/ and dist/src/)
  const segments = __dirname.split(path.sep);
  const distIdx = segments.lastIndexOf("dist");
  const projectRoot =
    distIdx !== -1
      ? segments.slice(0, distIdx).join(path.sep)
      : path.resolve(__dirname, "..", "..");
  const absPath = path.resolve(projectRoot, filePart.replace(/^\.\//, "")).replace(/\\/g, "/");
  return `file:${absPath}`;
}

const adapter = new PrismaLibSql({
  url: resolveDatabaseUrl(process.env.DATABASE_URL),
});

export const prisma = new PrismaClient({ adapter });
export default prisma;
