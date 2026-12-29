import express, { type NextFunction, type Request, type Response } from "express";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import {
  autentikasiWajib,
  periksaRole,
  type RequestTerautentikasi,
} from "./auth.middleware.ts";
import { signAccessToken, type UserRole } from "./token.service.ts";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export interface AkunPengguna {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: UserRole;
  passwordHash: string;
}

export interface ProfilPublik {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: UserRole;
}

interface RekapAbsensiItem {
  nim: string;
  namaMahasiswa: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }

    const salt = Buffer.from(parts[1]!, "hex");
    const expectedKey = Buffer.from(parts[2]!, "hex");
    if (salt.length !== 16 || expectedKey.length !== KEY_LENGTH) {
      return false;
    }

    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
    return (
      actualKey.length === expectedKey.length &&
      timingSafeEqual(expectedKey, actualKey)
    );
  } catch {
    return false;
  }
}

function toProfilPublik(user: AkunPengguna): ProfilPublik {
  return {
    id: user.id,
    nim: user.nim,
    nama: user.nama,
    email: user.email,
    role: user.role,
  };
}

const usersStore: AkunPengguna[] = [];
let seedPromise: Promise<void> | null = null;

export const TEST_ACCOUNT_PASSWORDS = {
  mahasiswa: "MahasiswaAman123!",
  dosen: "DosenAman123!",
  staf: "StafAman123!",
} as const;

export async function ensureSeedUsers(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [mhsHash, dosenHash, stafHash] = await Promise.all([
        hashPassword(TEST_ACCOUNT_PASSWORDS.mahasiswa),
        hashPassword(TEST_ACCOUNT_PASSWORDS.dosen),
        hashPassword(TEST_ACCOUNT_PASSWORDS.staf),
      ]);

      usersStore.push(
        {
          id: 1,
          nim: "240160221022",
          nama: "Marsya Nurdrianti",
          email: "marsya.mhs@absensi.test",
          role: "mahasiswa",
          passwordHash: mhsHash,
        },
        {
          id: 2,
          nim: "198504120001",
          nama: "Dosen Pengampu",
          email: "dosen@absensi.test",
          role: "dosen",
          passwordHash: dosenHash,
        },
        {
          id: 3,
          nim: "199208150002",
          nama: "Staf Akademik Absensi",
          email: "staf@absensi.test",
          role: "staf",
          passwordHash: stafHash,
        }
      );
    })();
  }

  return seedPromise;
}

const dataRekapAbsensi: RekapAbsensiItem[] = [
  {
    nim: "240160221022",
    namaMahasiswa: "Marsya Nurdrianti",
    hadir: 9,
    izin: 1,
    sakit: 0,
    alpa: 0,
  },
];

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Latihan Individu Pertemuan 10 - JWT & Authorization (Role Staf)",
    author: "Marsya Nurdrianti (240160221022)",
    kelas: "SI-VA",
  });
});

app.post("/auth/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureSeedUsers();

    const body: unknown = req.body;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Request body harus berupa objek JSON",
      });
    }

    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Field email wajib berupa string tidak kosong",
      });
    }

    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Field password wajib berupa string tidak kosong",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = usersStore.find((item) => item.email === normalizedEmail);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah",
      });
    }

    const token = signAccessToken(user.id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: {
        token,
        user: toProfilPublik(user),
      },
    });
  } catch (error) {
    return next(error);
  }
});

// Endpoint terlindungi umum: dapat diakses semua role terautentikasi (mahasiswa, dosen, staf).
app.get(
  "/protected/me",
  autentikasiWajib,
  async (req: RequestTerautentikasi, res: Response, next: NextFunction) => {
    try {
      await ensureSeedUsers();
      const userId = req.klaim?.sub;
      const user = usersStore.find((item) => item.id === userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Akun pengguna tidak ditemukan",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Profil pengguna berhasil diambil",
        data: toProfilPublik(user),
      });
    } catch (error) {
      return next(error);
    }
  }
);

// Endpoint khusus role dosen.
app.get(
  "/protected/pengguna",
  autentikasiWajib,
  periksaRole("dosen"),
  async (_req: RequestTerautentikasi, res: Response, next: NextFunction) => {
    try {
      await ensureSeedUsers();
      return res.status(200).json({
        success: true,
        message: "Daftar pengguna khusus dosen berhasil diambil",
        data: usersStore.map(toProfilPublik),
      });
    } catch (error) {
      return next(error);
    }
  }
);

// Endpoint khusus role ketiga: staf (Latihan Individu Pertemuan 10).
app.get(
  "/protected/staf/rekap-absensi",
  autentikasiWajib,
  periksaRole("staf"),
  (_req: RequestTerautentikasi, res: Response) => {
    return res.status(200).json({
      success: true,
      message: "Rekap administrasi absensi khusus staf berhasil diambil",
      data: dataRekapAbsensi,
    });
  }
);

app.use((_req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err instanceof SyntaxError &&
    typeof err === "object" &&
    err !== null &&
    "body" in err &&
    (("status" in err && (err as { status: unknown }).status === 400) ||
      ("statusCode" in err &&
        (err as { statusCode: unknown }).statusCode === 400))
  ) {
    return res.status(400).json({
      success: false,
      message: "Format JSON tidak valid",
    });
  }

  console.error("Unhandled Error:", err instanceof Error ? err.message : err);
  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export { app };
export default app;
