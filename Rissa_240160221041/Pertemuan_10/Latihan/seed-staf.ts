import { buatAkun } from "./src/service/auth.service.ts";
import { prisma } from "./client.ts";

await buatAkun({
  nama: "Budi Staf",
  email: "staf@kampus.ac.id",
  password: "password123",
  role: "staf",
});

console.log("Akun staf berhasil dibuat!");
await prisma.$disconnect();