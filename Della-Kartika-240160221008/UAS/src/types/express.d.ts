import "express";

export interface AuthenticatedUser {
  sub: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
}

declare module "express-serve-static-core" {
  interface Request {
    requestId?: string;
    user?: AuthenticatedUser;
  }
}
