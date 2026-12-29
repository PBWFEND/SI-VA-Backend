import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "./generated/client.ts";

const adapter = new PrismaLibSql({
  url: "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

try {
  const result = await prisma.$queryRaw`SELECT 1`;
  console.log("DATABASE BERHASIL TERHUBUNG:", result);
} catch (error) {
  console.error("ERROR ASLI DATABASE:");
  console.error(error);
} finally {
  await prisma.$disconnect();
}