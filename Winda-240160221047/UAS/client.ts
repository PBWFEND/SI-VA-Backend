import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/prisma/client.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";

const konfigurasi = ambilKonfigurasi();

const adapter = new PrismaBetterSqlite3({
  url: konfigurasi.DATABASE_URL,
});

export const prisma = new PrismaClient({ adapter });
