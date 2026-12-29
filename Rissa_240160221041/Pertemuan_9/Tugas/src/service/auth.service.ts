import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../../client";

type DataRegister = {
  nama: string;
  email: string;
  password: string;
};

type ProfilPublik = {
  id: number;
  nama: string;
  email: string;
  createdAt: Date;
};

const hitungDerivedKey = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(Buffer.from(key));
    });
  });

const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

const verifikasiPassword = async (password: string, storedHash: string) => {
  const [algorithm, saltHex, keyHex] = storedHash.split("$");
  if (algorithm !== "scrypt" || !saltHex || !keyHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);
  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
};

export const registerPengguna = async ({ nama, email, password }: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return await prisma.pengguna.create({
    data: { nama, email, passwordHash },
    select: { id: true, nama: true, email: true, createdAt: true },
  });
};

export const loginPengguna = async (email: string, password: string): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({ where: { email } });
  if (!pengguna || !(await verifikasiPassword(password, pengguna.passwordHash))) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    createdAt: pengguna.createdAt,
  };
};