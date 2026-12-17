import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../prisma/generated/client.ts";
import { ambilKonfigurasi } from "../config/env.ts";

const adapter = new PrismaBetterSqlite3({
  url: ambilKonfigurasi().databaseUrl,
});

const prisma = new PrismaClient({ adapter });

export { prisma };
