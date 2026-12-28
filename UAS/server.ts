import "dotenv/config";
import { app } from "./app.ts";
import { prisma } from "./client.ts";

const port = Number(process.env.PORT ?? 3016);
const server = app.listen(port, () => {
  console.log(`Server UAS E-Warung Kampus berjalan di http://localhost:${port}`);
});

const tutup = () => {
  server.close(() => { void prisma.$disconnect().finally(() => process.exit(0)); });
};
process.on("SIGINT", tutup);
process.on("SIGTERM", tutup);
