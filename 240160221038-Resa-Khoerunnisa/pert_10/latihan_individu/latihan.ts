
import jwt from "jsonwebtoken";

export type Role =
  | "customer"
  | "kasir"
  | "admin"
  | "pemilik"
  | "staf";

interface Pengguna {
  id: number;
  nama: string;
  email: string;
  password: string;
  role: Role;
}

interface IsiToken {
  sub: string;
  email: string;
  role: Role;
}

const daftarPengguna: Pengguna[] = [
  {
    id: 1,
    nama: "Pelanggan",
    email: "customer@baloh.com",
    password: "customer123",
    role: "customer",
  },
  {
    id: 2,
    nama: "Staf Baloh",
    email: "staf@baloh.com",
    password: "staf12345",
    role: "staf",
  },
];

function ambilSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET minimal harus 32 byte.");
  }

  return secret;
}

// Login dan pembuatan access token
export function login(email: string, password: string) {
  const pengguna = daftarPengguna.find(
    (item) =>
      item.email === email && item.password === password
  );

  if (!pengguna) {
    return {
      status: 401,
      pesan: "Email atau password salah.",
    };
  }

  const token = jwt.sign(
    {
      email: pengguna.email,
      role: pengguna.role,
    },
    ambilSecret(),
    {
      subject: String(pengguna.id),
      expiresIn: "15m",
    }
  );

  return {
    status: 200,
    pesan: "Login berhasil.",
    token,
  };
}

// Memeriksa token JWT
export function verifikasiToken(token: string): IsiToken | null {
  try {
    const hasil = jwt.verify(token, ambilSecret());

    if (
      typeof hasil === "string" ||
      typeof hasil.sub !== "string" ||
      typeof hasil.email !== "string" ||
      !["customer", "kasir", "admin", "pemilik", "staf"].includes(
        String(hasil.role)
      )
    ) {
      return null;
    }

    return {
      sub: hasil.sub,
      email: hasil.email,
      role: hasil.role as Role,
    };
  } catch {
    return null;
  }
}

// Endpoint yang hanya dapat diakses oleh staf
export function aksesEndpointStaf(token?: string) {
  if (!token) {
    return {
      status: 401,
      pesan: "Unauthorized. Token tidak ditemukan.",
    };
  }

  const pengguna = verifikasiToken(token);

  if (!pengguna) {
    return {
      status: 401,
      pesan: "Unauthorized. Token tidak valid atau kedaluwarsa.",
    };
  }

  if (pengguna.role !== "staf") {
    return {
      status: 403,
      pesan: "Forbidden. Hanya staf yang dapat mengakses endpoint ini.",
    };
  }

  return {
    status: 200,
    pesan: "Akses berhasil. Selamat datang di halaman staf.",
    data: {
      id: pengguna.sub,
      email: pengguna.email,
      role: pengguna.role,
    },
  };
}
