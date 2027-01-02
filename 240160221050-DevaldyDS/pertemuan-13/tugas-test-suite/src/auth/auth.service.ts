import { Prisma } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { prisma } from "../../client.js";
import { konfigurasi } from "../config/env.js";
import { conflictError } from "../errors/app-error.js";

export async function registerUser(email: string, password: string) {
  const normalizedEmail = email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    return await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw conflictError("Email sudah terdaftar");
    }
    throw error;
  }
}

export async function loginUser(email: string, password: string) {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) return null;

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) return null;

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function generateAccessToken(user: {
  id: number;
  email: string;
  role: string;
}) {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: konfigurasi.jwtExpiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    konfigurasi.jwtSecret,
    options,
  );
}
