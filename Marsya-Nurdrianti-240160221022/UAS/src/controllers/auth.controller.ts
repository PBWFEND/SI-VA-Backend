import type { NextFunction, Request, Response } from "express";
import { unauthorizedError } from "../errors/app-error.ts";
import type { AuthenticatedRequest } from "../middlewares/auth.ts";
import {
  authenticateUser,
  getUserById,
  listUsers,
  registerMahasiswa,
  updateUserRole,
} from "../services/auth.service.ts";
import { signAccessToken, type UserRole } from "../services/token.service.ts";
import { parsePositiveId } from "../validations/absensi.validation.ts";
import {
  VALID_ROLES,
  validateLogin,
  validateRegister,
  validateRoleUpdate,
} from "../validations/auth.validation.ts";

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = validateRegister(req.body);
    const user = await registerMahasiswa(input);
    res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = validateLogin(req.body);
    const user = await authenticateUser(input.email, input.password);
    if (!user) {
      throw unauthorizedError("Email atau password salah");
    }

    const token = signAccessToken(user.id, user.role);
    res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: { token, user },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) throw unauthorizedError();
    const user = await getUserById(req.user.sub);
    res.status(200).json({
      success: true,
      message: "Profil pengguna berhasil diambil",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawRole = req.query["role"];
    let roleFilter: UserRole | undefined;
    if (typeof rawRole === "string" && (VALID_ROLES as readonly string[]).includes(rawRole)) {
      roleFilter = rawRole as UserRole;
    }
    const users = await listUsers(roleFilter);
    res.status(200).json({
      success: true,
      message: "Daftar pengguna berhasil diambil",
      total: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllMahasiswa(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const mahasiswa = await listUsers("MAHASISWA");
    res.status(200).json({
      success: true,
      message: "Daftar mahasiswa berhasil diambil",
      total: mahasiswa.length,
      data: mahasiswa,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchUserRole(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = parsePositiveId(req.params["id"], "ID pengguna");
    const role = validateRoleUpdate(req.body);
    const updated = await updateUserRole(userId, role);
    res.status(200).json({
      success: true,
      message: "Role pengguna berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
