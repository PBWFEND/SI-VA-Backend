export type RolePengguna = "admin" | "mahasiswa";

export interface UserTerautentikasi {
  id: number;
  email: string;
  role: RolePengguna;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: UserTerautentikasi;
    }
  }
}

export {};
