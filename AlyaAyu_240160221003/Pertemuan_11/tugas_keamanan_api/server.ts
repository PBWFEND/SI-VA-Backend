import "dotenv/config";
import app from "./app.ts";
import { prisma } from "./client.ts";

const port = Number(process.env.PORT ?? 3011);

const server = app.listen(port, () => {
  console.log(`Keamanan API Perpustakaan berjalan di http://localhost:${port}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

export default server;
