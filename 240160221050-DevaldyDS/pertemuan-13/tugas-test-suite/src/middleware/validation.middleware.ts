import { body, validationResult } from "express-validator";
import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.js";
import {
  validasiDataBuku,
  validasiFilterBuku,
  validasiIdBuku,
  validasiUpdateBuku,
} from "../validation/buku.validation.js";

const isObjectJson = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const rejectUnknownFields = (value: unknown, allowedFields: string[]) => {
  if (!isObjectJson(value)) {
    throw new Error("Body harus berupa object JSON");
  }

  const unknownFields = Object.keys(value).filter(
    (key) => !allowedFields.includes(key),
  );
  if (unknownFields.length > 0) {
    throw new Error(`Field tidak diizinkan: ${unknownFields.join(", ")}`);
  }

  return true;
};

export const handleValidationErrors: RequestHandler = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const details = errors.array().map((error) => ({
      field: error.type === "field" ? error.path : "body",
      message: error.msg,
    }));

    return next(validationError(details, "Validasi input gagal"));
  }

  next();
};

export const validateBukuId: RequestHandler = (req, _res, next) => {
  try {
    validasiIdBuku(req.params.id);
    next();
  } catch (error) {
    next(error);
  }
};

export const validateBukuQuery: RequestHandler = (req, _res, next) => {
  try {
    validasiFilterBuku(req.query);
    next();
  } catch (error) {
    next(error);
  }
};

export const validateCreateBuku: RequestHandler = (req, _res, next) => {
  try {
    req.body = validasiDataBuku(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateBuku: RequestHandler = (req, _res, next) => {
  try {
    req.body = validasiUpdateBuku(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

export const validateRegister = [
  body().custom((value) => rejectUnknownFields(value, ["email", "password"])),
  body("email")
    .isString()
    .withMessage("Email wajib berupa teks")
    .bail()
    .trim()
    .isLength({ max: 254 })
    .withMessage("Email maksimal 254 karakter")
    .bail()
    .isEmail()
    .withMessage("Format email tidak valid"),
  body("password")
    .isString()
    .withMessage("Password wajib berupa teks")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password harus terdiri dari 8-72 karakter"),
];

export const validateLogin = [
  body().custom((value) => rejectUnknownFields(value, ["email", "password"])),
  body("email")
    .isString()
    .withMessage("Email wajib berupa teks")
    .bail()
    .trim()
    .isLength({ max: 254 })
    .withMessage("Email maksimal 254 karakter")
    .bail()
    .isEmail()
    .withMessage("Format email tidak valid"),
  body("password")
    .isString()
    .withMessage("Password wajib diisi")
    .bail()
    .isLength({ min: 1, max: 72 })
    .withMessage("Password harus terdiri dari 1-72 karakter"),
];
