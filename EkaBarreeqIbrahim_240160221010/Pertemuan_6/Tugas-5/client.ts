/**
 * Prisma client helper — singleton koneksi database SQLite.
 * Identitas: Eka Barreeq Ibrahim - 240160221010 - SI-VA
 *
 * Prasyarat:
 *   1. Copy-Item .env.example .env
 *   2. npx prisma@7 migrate dev --name init
 *   3. npx prisma@7 generate
 */

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./prisma/generated/client.ts";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

export { prisma };