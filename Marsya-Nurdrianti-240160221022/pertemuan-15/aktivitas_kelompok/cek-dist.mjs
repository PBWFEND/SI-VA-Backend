import prisma from "./dist/src/client.js";

try {
  const result = await prisma.$queryRaw`SELECT 1`;
  console.log("DATABASE DIST BERHASIL:", result);
} catch (error) {
  console.error("ERROR ASLI:", error);
} finally {
  await prisma.$disconnect();
}