import type { RequestHandler } from "express";
import { unauthorizedError, validationError } from "../errors/app-error.ts";
import { autentikasi, buatAkun } from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";
import { bacaKredensial } from "../validation/auth.validation.ts";

export { bacaKredensial };

export const handlerRegister: RequestHandler = async (request, response) => {
  const data = bacaKredensial(request.body, true);
  if (!data.nama) {
    throw validationError(["nama wajib diisi"], "Validasi gagal");
  }

  const pengguna = await buatAkun({
    nama: data.nama,
    email: data.email,
    password: data.password,
  });
  response.status(201).json({ success: true, message: "Akun berhasil dibuat", data: pengguna });
};

export const handlerLogin: RequestHandler = async (request, response) => {
  const data = bacaKredensial(request.body, false);
  const pengguna = await autentikasi(data.email, data.password);
  if (!pengguna) {
    throw unauthorizedError("Email atau password tidak sesuai");
  }

  const token = buatToken({ sub: pengguna.id, role: pengguna.role });
  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { ...pengguna, token },
  });
};
