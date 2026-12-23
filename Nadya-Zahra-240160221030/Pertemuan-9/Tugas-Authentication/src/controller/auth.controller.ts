import type { RequestHandler } from "express";
import * as authService from "../service/auth.service.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_PATTERN = /^\d{8,20}$/;

export const handlerRegister: RequestHandler = async (req, res, next) => {
  try {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      res.status(400).json({ success: false, message: "Request body harus berupa objek JSON" });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const allowedFields = ["nama", "email", "nim", "password"];
    const unknownField = Object.keys(body).find((k) => !allowedFields.includes(k));
    if (unknownField !== undefined) {
      res.status(400).json({
        success: false,
        message: `Field '${unknownField}' tidak diizinkan pada registrasi`,
      });
      return;
    }

    const nama = typeof body.nama === "string" ? body.nama.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (nama.length < 2 || nama.length > 100) {
      res.status(400).json({ success: false, message: "nama harus 2–100 karakter" });
      return;
    }
    if (email.length === 0 || email.length > 150 || !EMAIL_PATTERN.test(email)) {
      res.status(400).json({ success: false, message: "Format email tidak valid" });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ success: false, message: "password harus 8–128 karakter" });
      return;
    }

    let nim: string | undefined;
    if (body.nim !== undefined && body.nim !== null && body.nim !== "") {
      if (typeof body.nim !== "string" || !NIM_PATTERN.test(body.nim.trim())) {
        res.status(400).json({ success: false, message: "nim harus berupa 8–20 digit angka" });
        return;
      }
      nim = body.nim.trim();
    }

    const data = await authService.register({ nama, email, nim, password });
    res.status(201).json({ success: true, message: "Registrasi berhasil", data });
  } catch (error) {
    next(error);
  }
};

export const handlerLogin: RequestHandler = async (req, res, next) => {
  try {
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
      res.status(400).json({ success: false, message: "Request body harus berupa objek JSON" });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const allowedFields = ["email", "password"];
    const unknownField = Object.keys(body).find((k) => !allowedFields.includes(k));
    if (unknownField !== undefined) {
      res.status(400).json({
        success: false,
        message: `Field '${unknownField}' tidak diizinkan`,
      });
      return;
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!EMAIL_PATTERN.test(email) || password.length === 0 || password.length > 128) {
      res.status(400).json({ success: false, message: "email dan password wajib diisi dengan valid" });
      return;
    }

    const data = await authService.login({ email, password });
    res.status(200).json({ success: true, message: "Login berhasil", data });
  } catch (error) {
    next(error);
  }
};
