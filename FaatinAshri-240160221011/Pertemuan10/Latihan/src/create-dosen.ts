import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./lib/prisma";

async function main() {
  const hashedPassword = await bcrypt.hash("Dosen12345", 12);

  const dosen = await prisma.user.upsert({
    where: {
      email: "dosen@test.com",
    },
    update: {
      role: "dosen",
      password: hashedPassword,
    },
    create: {
      nama: "Dosen Test",
      email: "dosen@test.com",
      password: hashedPassword,
      role: "dosen",
    },
  });

  console.log("Akun dosen berhasil disiapkan:", {
    id: dosen.id,
    email: dosen.email,
    role: dosen.role,
  });
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });