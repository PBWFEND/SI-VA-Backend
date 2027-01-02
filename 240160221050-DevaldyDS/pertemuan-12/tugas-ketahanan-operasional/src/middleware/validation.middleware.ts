import { body, param, query, validationResult } from "express-validator";
import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.js";

const MAX_INT32 = 2_147_483_647;

const isObjectJson = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const rejectUnknownFields = (
  value: unknown,
  allowedFields: string[],
  requireAtLeastOne = false,
) => {
  if (!isObjectJson(value)) {
    throw new Error("Body harus berupa object JSON");
  }

  const keys = Object.keys(value);
  if (requireAtLeastOne && keys.length === 0) {
    throw new Error("Minimal satu field harus dikirim");
  }

  const unknownFields = keys.filter((key) => !allowedFields.includes(key));
  if (unknownFields.length > 0) {
    throw new Error(`Field tidak diizinkan: ${unknownFields.join(", ")}`);
  }

  return true;
};

const isValidTahun = (value: unknown) => {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1000 ||
    value > 2100
  ) {
    throw new Error("Tahun harus berupa integer antara 1000-2100");
  }
  return true;
};

const isValidStok = (value: unknown) => {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_INT32
  ) {
    throw new Error(`Stok harus berupa integer antara 0-${MAX_INT32}`);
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

export const validateBukuId = [
  param("id")
    .matches(/^[1-9]\d*$/)
    .withMessage("ID harus berupa bilangan bulat positif")
    .bail()
    .custom((value) => {
      const id = Number(value);
      if (!Number.isSafeInteger(id) || id > MAX_INT32) {
        throw new Error(`ID melebihi batas maksimum (${MAX_INT32})`);
      }
      return true;
    }),
];

export const validateBukuQuery = [
  query("minStok")
    .optional({ values: "undefined" })
    .isString()
    .withMessage("minStok harus berupa satu nilai angka")
    .bail()
    .matches(/^\d+$/)
    .withMessage("minStok harus berupa bilangan bulat minimal 0")
    .bail()
    .custom((value) => {
      const angka = Number(value);
      if (!Number.isSafeInteger(angka) || angka > MAX_INT32) {
        throw new Error(`minStok melebihi batas maksimum (${MAX_INT32})`);
      }
      return true;
    }),
];

export const validateCreateBuku = [
  body().custom((value) =>
    rejectUnknownFields(value, ["judul", "penulis", "tahun", "stok"]),
  ),
  body("judul")
    .isString()
    .withMessage("Judul harus berupa teks")
    .bail()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage("Judul harus terdiri dari 3-150 karakter"),
  body("penulis")
    .isString()
    .withMessage("Penulis harus berupa teks")
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Penulis harus terdiri dari 3-100 karakter"),
  body("tahun").custom(isValidTahun),
  body("stok").optional({ values: "undefined" }).custom(isValidStok),
];

export const validateUpdateBuku = [
  body().custom((value) =>
    rejectUnknownFields(value, ["judul", "penulis", "tahun", "stok"], true),
  ),
  body("judul")
    .optional({ values: "undefined" })
    .isString()
    .withMessage("Judul harus berupa teks")
    .bail()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage("Judul harus terdiri dari 3-150 karakter"),
  body("penulis")
    .optional({ values: "undefined" })
    .isString()
    .withMessage("Penulis harus berupa teks")
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Penulis harus terdiri dari 3-100 karakter"),
  body("tahun").optional({ values: "undefined" }).custom(isValidTahun),
  body("stok").optional({ values: "undefined" }).custom(isValidStok),
];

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
