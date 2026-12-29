import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../generated/client.ts";
import { env } from "./env.ts";

const adapter = new PrismaLibSql({
  url: env.DATABASE_URL,
});

export const prisma = new PrismaClient({ adapter });
