import { prisma } from "../../client.ts";
import bcrypt from "bcryptjs";

export const cariPenggunaDenganEmail = (email: string) => {
  return prisma.pengguna.findUnique({
    where: { email },
  });
};

export const daftarPengguna = async (data: {
  nama: string;
  email: string;
  password: string;
}) => {
  const passwordHash = await bcrypt.hash(data.password, 12);

  return prisma.pengguna.create({
    data: {
      nama: data.nama,
      email: data.email,
      password: passwordHash,
      role: "mahasiswa",
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
};
