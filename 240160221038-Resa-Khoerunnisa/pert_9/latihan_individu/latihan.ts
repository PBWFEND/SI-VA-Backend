
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

type DataPengguna = {
  nama: string;
  email: string;
  nim: string;
  salt: string;
  passwordHash: string;
};

const database: DataPengguna[] = [];

const hitungHash = (
  password: string,
  salt: Buffer
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(Buffer.from(key));
    });
  });
};

export const validasiNIM = (nim: unknown): nim is string => {
  return typeof nim === "string" && /^\d{12}$/.test(nim);
};

export const validasiEmail = (email: unknown): email is string => {
  return (
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
};

export const validasiPassword = (
  password: unknown
): password is string => {
  return typeof password === "string" && password.length >= 8;
};

export const register = async (data: {
  nama: unknown;
  email: unknown;
  nim: unknown;
  password: unknown;
}) => {
  if (
    typeof data.nama !== "string" ||
    !validasiEmail(data.email) ||
    !validasiNIM(data.nim) ||
    !validasiPassword(data.password)
  ) {
    return { status: 400, message: "Data tidak valid" };
  }

  const { nama, email, nim, password } = data;

  if (database.some((user) => user.nim === nim)) {
    return { status: 409, message: "NIM sudah terdaftar" };
  }

  if (database.some((user) => user.email === email)) {
    return { status: 409, message: "Email sudah terdaftar" };
  }

  const salt = randomBytes(16);
  const passwordHash = await hitungHash(password, salt);

  database.push({
    nama,
    email,
    nim,
    salt: salt.toString("hex"),
    passwordHash: passwordHash.toString("hex"),
  });

  return {
    status: 201,
    message: "Registrasi berhasil",
    data: { nama, email, nim },
  };
};

export const login = async (
  email: unknown,
  password: unknown
) => {
  if (!validasiEmail(email) || !validasiPassword(password)) {
    return { status: 400, message: "Email atau password tidak valid" };
  }

  const pengguna = database.find((user) => user.email === email);

  if (!pengguna) {
    return { status: 401, message: "Email atau password tidak sesuai" };
  }

  const salt = Buffer.from(pengguna.salt, "hex");
  const hashTersimpan = Buffer.from(pengguna.passwordHash, "hex");
  const hashInput = await hitungHash(password, salt);

  if (
    hashInput.length !== hashTersimpan.length ||
    !timingSafeEqual(hashInput, hashTersimpan)
  ) {
    return { status: 401, message: "Email atau password tidak sesuai" };
  }

  return {
    status: 200,
    message: "Login berhasil",
    data: {
      nama: pengguna.nama,
      email: pengguna.email,
      nim: pengguna.nim,
    },
  };
};
