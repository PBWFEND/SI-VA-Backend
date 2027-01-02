import {
  autentikasiWajib,
  periksaRole,
  type RequestDenganPengguna,
} from "./src/middleware/auth.middleware.ts";
import authRoutes from "./src/routes/auth.routes.ts";
import express from "express";
import bukuRoutes from "./src/routes/buku.routes.ts";

const app = express();

// Middleware untuk membaca JSON
app.use(express.json());
app.use("/auth", authRoutes);

// Middleware untuk mencatat aktivitas
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// Halaman utama
app.get("/", (req, res) => {
  res.status(200).json({
    pesan: "API Perpustakaan berhasil dijalankan",
  });
});

// Endpoint untuk mengecek server
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
  });
});

// Endpoint yang hanya bisa diakses setelah login
app.get("/profil", autentikasiWajib, (req: RequestDenganPengguna, res) => {
  res.status(200).json({
    pesan: "Berhasil mengakses profil",
    pengguna: req.pengguna,
  });
});
// Endpoint khusus admin
app.get("/admin", autentikasiWajib, periksaRole("admin"), (req, res) => {
  res.status(200).json({
    pesan: "Selamat datang di halaman admin",
  });
});

// Menggunakan routes buku
app.use("/buku", bukuRoutes);

// Jika alamat tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    pesan: "Endpoint tidak ditemukan",
  });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);

  res.status(500).json({
    pesan: "Terjadi kesalahan pada server",
  });
});

export default app;
