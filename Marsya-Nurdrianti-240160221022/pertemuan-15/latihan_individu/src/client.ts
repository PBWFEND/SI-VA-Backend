
import { config } from "./config.ts";
import path from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/client.ts";

// Gunakan root project sebagai dasar lokasi database.
const relativeDb = config.databaseUrl.replace(/^file:/, "");

const dbPath = path.resolve(
  process.cwd(),
  relativeDb
).replace(/\\/g, "/");

const dbUrl = `file:${dbPath}`;

const adapter = new PrismaLibSql({
  url: dbUrl,
});

export const prisma = new PrismaClient({ adapter });
export default prisma;
