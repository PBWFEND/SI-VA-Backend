import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { konfigurasi } from "./env.ts";

const adapter = new PrismaBetterSqlite3({
  url: konfigurasi.databaseUrl,
});

export const prisma = new PrismaClient({ adapter });
export default prisma;
