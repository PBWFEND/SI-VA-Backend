
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";

const scryptAsync = promisify(scrypt);

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
};

const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  const [algorithm, salt, key] = storedHash.split("$");

  if (algorithm !== "scrypt" || !salt || !key) {
    return false;
  }

  const originalKey = Buffer.from(key, "hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

  if (originalKey.length !== derivedKey.length) {
    return false;
  }

  return timingSafeEqual(originalKey, derivedKey);
};

export const registerUser = async (data: {
  nama: string;
  email: string;
  password: string;
}) => {
  const passwordHash = await hashPassword(data.password);

  return prisma.user.create({
    data: {
      nama: data.nama,
      email: data.email,
      password: passwordHash,
    },
    select: {
      id: true,
      nama: true,
      email: true,
      createdAt: true,
    },
  });
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return null;
  }

  const isPasswordValid = await verifyPassword(
    password,
    user.password
  );

  if (!isPasswordValid) {
    return null;
  }

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    createdAt: user.createdAt,
  };
};
