import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./lib/prisma";

async function main() {
  const hashedPassword = await bcrypt.hash("Staf12345", 12);

  const staf = await prisma.user.upsert({
    where: {
      email: "staf@test.com",
    },
    update: {
      role: "staf",
      password: hashedPassword,
    },
    create: {
      nama: "Staf Test",
      email: "staf@test.com",
      password: hashedPassword,
      role: "staf",
    },
  });

  console.log("Akun staf berhasil disiapkan:", {
    id: staf.id,
    email: staf.email,
    role: staf.role,
  });
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });