import { registerPengguna } from "./src/service/auth.service.ts";
import { prisma } from "./client.ts";

await registerPengguna({
  nama: "Admin Pustakawan",
  email: "pustakawan@perpustakaan.ac.id",
  password: "password123",
  role: "pustakawan",
});

console.log("Akun pustakawan berhasil dibuat!");
await prisma.$disconnect();