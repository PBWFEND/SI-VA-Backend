/**
 * Pertemuan 10 — App Express dengan JWT Authentication dan RBAC (user, staf, admin).
 */

import express, { type Request, type Response } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { registerUser, loginUser } from "./src/service/auth.service.ts";
import { buatAccessToken, type UserRole } from "./src/service/token.service.ts";
import { requireAuth, requireRole, type AuthenticatedRequest } from "./src/middleware/auth.middleware.ts";

const VALID_ROLES: UserRole[] = ["user", "admin", "staf"];
const NIM_PATTERN = /^\d{12}$/;

const isEmail = (v: string): boolean => {
  const at = v.indexOf("@");
  const dot = v.lastIndexOf(".");
  return at > 0 && at === v.lastIndexOf("@") && dot > at + 1 && dot < v.length - 1 && !v.includes(" ");
};

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ success: true, data: { status: "up" } });
});

app.post("/auth/register", async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ success: false, message: "Body harus berupa objek JSON" });
    return;
  }
  const { nama, email, nim, password, role } = body;
  const chosenRole: UserRole =
    role === undefined ? "user" : VALID_ROLES.includes(role as UserRole) ? (role as UserRole) : "user";

  if (
    typeof nama !== "string" || nama.trim() === "" ||
    typeof email !== "string" || !isEmail(email.trim().toLowerCase()) ||
    typeof nim !== "string" || !NIM_PATTERN.test(nim.trim()) ||
    typeof password !== "string" || password.length < 8 ||
    (role !== undefined && !VALID_ROLES.includes(role as UserRole))
  ) {
    res.status(400).json({ success: false, message: "Input registrasi tidak valid" });
    return;
  }

  const result = await registerUser({ nama, email, nim, password, role: chosenRole });
  if (result.conflict) {
    res.status(409).json({ success: false, message: "Email atau NIM sudah terdaftar" });
    return;
  }

  res.status(201).json({ success: true, message: "Akun berhasil dibuat", data: result.user });
});

app.post("/auth/login", async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ success: false, message: "Body harus berupa objek JSON" });
    return;
  }
  const { email, password } = body;
  if (typeof email !== "string" || !isEmail(email.trim().toLowerCase()) || typeof password !== "string" || password.length === 0) {
    res.status(400).json({ success: false, message: "Email dan password wajib diisi" });
    return;
  }

  const user = await loginUser(email, password);
  if (!user) {
    res.status(401).json({ success: false, message: "Email atau password tidak sesuai" });
    return;
  }

  const accessToken = buatAccessToken({
    sub: String(user.id),
    email: user.email,
    nim: user.nim,
    role: user.role,
  });

  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { accessToken, tokenType: "Bearer", user },
  });
});

// Endpoint terlindungi: semua user terautentikasi
app.get("/api/profile", requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({ success: true, data: req.user });
});

// Endpoint terlindungi: khusus admin
app.get("/api/admin/panel", requireAuth, requireRole("admin"), (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({ success: true, message: "Akses admin diizinkan", data: { role: req.user?.role } });
});

// Endpoint terlindungi: khusus staf (Latihan Individu §19.1)
app.get("/api/staf/dashboard", requireAuth, requireRole("staf"), (req: AuthenticatedRequest, res: Response) => {
  res.status(200).json({ success: true, message: "Akses staf diizinkan", data: { role: req.user?.role } });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

export { app };
export default app;
