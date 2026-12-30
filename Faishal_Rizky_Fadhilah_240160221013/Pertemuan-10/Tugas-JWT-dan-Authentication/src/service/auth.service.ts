/**
 * Pertemuan 10 — Auth Service (in-memory store + scrypt hashing dari pola P9).
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import type { UserRole } from "./token.service.ts";

export interface StoredUser {
  id: number;
  nama: string;
  email: string;
  nim: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<StoredUser, "passwordHash">;

const users: StoredUser[] = [];
let nextId = 1;

const deriveKey = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(Buffer.from(key));
    });
  });

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
};

const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const actual = await deriveKey(password, salt);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const resetUsers = () => {
  users.length = 0;
  nextId = 1;
};

export const registerUser = async (input: {
  nama: string;
  email: string;
  nim: string;
  password: string;
  role?: UserRole;
}): Promise<{ user?: PublicUser; conflict?: boolean }> => {
  const email = input.email.trim().toLowerCase();
  const nim = input.nim.trim();
  if (users.some((u) => u.email === email || u.nim === nim)) {
    return { conflict: true };
  }
  const user: StoredUser = {
    id: nextId++,
    nama: input.nama.trim(),
    email,
    nim,
    role: input.role ?? "user",
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  const { passwordHash: _omitted, ...publicUser } = user;
  return { user: publicUser };
};

export const loginUser = async (
  email: string,
  password: string
): Promise<PublicUser | null> => {
  const normalized = email.trim().toLowerCase();
  const found = users.find((u) => u.email === normalized);
  if (!found || !(await verifyPassword(password, found.passwordHash))) {
    return null;
  }
  const { passwordHash: _omitted, ...publicUser } = found;
  return publicUser;
};
