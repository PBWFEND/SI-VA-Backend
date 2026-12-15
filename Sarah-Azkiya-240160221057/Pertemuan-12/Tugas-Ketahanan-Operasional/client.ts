import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./prisma/generated/client.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";

const cfg = ambilKonfigurasi();

const adapter = new PrismaBetterSqlite3({
  url: cfg.databaseUrl,
});

export const prisma = new PrismaClient({ adapter });
