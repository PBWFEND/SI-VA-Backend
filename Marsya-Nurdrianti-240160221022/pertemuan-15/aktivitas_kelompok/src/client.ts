import { config } from "./config.ts";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/client.ts";

const adapter = new PrismaLibSql({
  url: config.databaseUrl,
});

export const prisma = new PrismaClient({ adapter });
export default prisma;