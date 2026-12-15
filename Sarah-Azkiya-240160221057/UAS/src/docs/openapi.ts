import type { Skema } from "./skema.ts";

export interface ParameterDokumen {
  name: string;
  in: "path" | "query";
  required: boolean;
  description: string;
  schema: Skema;
  example?: string;
}

export interface ResponsDokumen {
  description: string;
  headers?: Record<string, unknown>;
  content?: Record<string, { schema: Skema; example?: unknown }>;
}

export interface OperasiDokumen {
  tags: string[];
  summary: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: { required: boolean; content: Record<string, { schema: Skema }> };
  responses: Record<string, ResponsDokumen>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: Array<{ url: string; description: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, Skema>;
  };
}

const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request yang sama dengan properti requestId pada body JSON.",
    schema: { type: "string", format: "uuid" },
  },
};

const responsJson = (deskripsi: string, skema: Skema, contoh?: unknown): ResponsDokumen => ({
  description: deskripsi,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema: skema,
      ...(contoh !== undefined ? { example: contoh } : {}),
    },
  },
});

const contohBuku = {
  id: 1,
  isbn: "978-0132350884",
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  tahun: 2008,
  stok: 5,
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "Sistem Informasi Perpustakaan — Final Project UAS",
    version: "1.0.0",
    description:
      "REST API Sistem Informasi Perpustakaan (Buku, Anggota, Autentikasi JWT, RBAC, dan Transaksi Peminjaman/Pengembalian) — Sarah Azkiya (240160221057).",
  },
  servers: [{ url: "http://localhost:3016", description: "Server lokal UAS" }],
  tags: [
    { name: "Kesehatan", description: "Liveness & readiness check" },
    { name: "Autentikasi", description: "Register, login JWT, dan profil pengguna" },
    { name: "Buku", description: "Manajemen katalog buku dan ISBN" },
    { name: "Anggota", description: "Manajemen data anggota perpustakaan" },
    { name: "Peminjaman", description: "Transaksi peminjaman dan pengembalian atomik" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Liveness check proses aplikasi",
        operationId: "livenessCheck",
        responses: {
          "200": responsJson("Server berjalan", { $ref: "#/components/schemas/ResponsHealth" }),
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Readiness check konfigurasi dan koneksi database SQLite",
        operationId: "readinessCheck",
        responses: {
          "200": responsJson("Instance siap menerima trafik", {
            $ref: "#/components/schemas/ResponsReady",
          }),
          "503": responsJson("Instance belum siap atau database terputus", {
            $ref: "#/components/schemas/ResponsReady",
          }),
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Mendaftarkan akun mahasiswa baru (role selalu default mahasiswa)",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RegisterInput" } },
          },
        },
        responses: {
          "201": responsJson("Registrasi berhasil", {
            $ref: "#/components/schemas/ResponsPengguna",
          }),
          "400": responsJson("Validasi input gagal", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("Email atau NIM sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Login email & password untuk mendapatkan JWT access token",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } },
          },
        },
        responses: {
          "200": responsJson("Login berhasil", { $ref: "#/components/schemas/ResponsLogin" }),
          "400": responsJson("Validasi input gagal", { $ref: "#/components/schemas/ResponsError" }),
          "401": responsJson("Email atau password salah", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Autentikasi"],
        summary: "Mengambil profil pengguna yang sedang terautentikasi",
        operationId: "profilSaya",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Profil pengguna aktif", {
            $ref: "#/components/schemas/ResponsPengguna",
          }),
          "401": responsJson("Token tidak valid", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan daftar buku dengan filter opsional judul, penulis, dan minStok",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Kata kunci judul buku.",
            schema: { type: "string", minLength: 1 },
          },
          {
            name: "penulis",
            in: "query",
            required: false,
            description: "Kata kunci nama penulis.",
            schema: { type: "string", minLength: 1 },
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimal bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Daftar buku berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsDaftarBuku",
          }),
          "400": responsJson("Query filter tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru ke katalog (role staf atau dosen)",
        operationId: "tambahBuku",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BukuBaru" } },
          },
        },
        responses: {
          "201": responsJson("Buku berhasil ditambahkan", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": responsJson("Validasi input buku gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak diizinkan", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("ISBN buku sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail satu buku berdasarkan ID",
        operationId: "detailBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Detail buku berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": responsJson("Parameter id tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Memperbarui data buku (khusus staf)",
        operationId: "ubahBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BukuUpdate" } },
          },
        },
        responses: {
          "200": responsJson("Buku berhasil diperbarui", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": responsJson("Validasi pembaruan gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("Konflik ISBN unik", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus buku berdasarkan ID (khusus staf)",
        operationId: "hapusBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "204": { description: "Buku berhasil dihapus", headers: headerRequestId },
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
          "409": responsJson("Buku masih memiliki riwayat peminjaman", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/anggota": {
      get: {
        tags: ["Anggota"],
        summary: "Menampilkan daftar anggota perpustakaan (staf & dosen)",
        operationId: "daftarAnggota",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar anggota", { $ref: "#/components/schemas/ResponsDaftarAnggota" }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak diizinkan", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Mendaftarkan anggota baru (khusus staf)",
        operationId: "tambahAnggota",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/AnggotaBaru" } },
          },
        },
        responses: {
          "201": responsJson("Anggota berhasil didaftarkan", {
            $ref: "#/components/schemas/ResponsAnggota",
          }),
          "400": responsJson("Validasi anggota gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("NIM atau email anggota sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/anggota/{id}": {
      get: {
        tags: ["Anggota"],
        summary: "Mengambil detail satu anggota berdasarkan ID (staf & dosen)",
        operationId: "detailAnggota",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Detail anggota berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsAnggota",
          }),
          "400": responsJson("Parameter id tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Role tidak diizinkan", { $ref: "#/components/schemas/ResponsError" }),
          "404": responsJson("Anggota tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
      delete: {
        tags: ["Anggota"],
        summary: "Menghapus data anggota berdasarkan ID (khusus staf)",
        operationId: "hapusAnggota",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "204": { description: "Anggota berhasil dihapus", headers: headerRequestId },
          "400": responsJson("Parameter id tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Anggota tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("Anggota masih memiliki riwayat peminjaman", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/peminjaman": {
      get: {
        tags: ["Peminjaman"],
        summary: "Melihat daftar transaksi peminjaman (mahasiswa hanya melihat miliknya)",
        operationId: "daftarPeminjaman",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar transaksi peminjaman", {
            $ref: "#/components/schemas/ResponsDaftarPeminjaman",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
      post: {
        tags: ["Peminjaman"],
        summary: "Mencatat transaksi peminjaman baru dan mengurangi stok secara atomik (staf)",
        operationId: "pinjamBuku",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/PeminjamanBaru" } },
          },
        },
        responses: {
          "201": responsJson("Peminjaman berhasil dicatat", {
            $ref: "#/components/schemas/ResponsPeminjaman",
          }),
          "400": responsJson("Validasi peminjaman gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku atau anggota tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("Stok buku tidak mencukupi", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/peminjaman/{id}/kembali": {
      patch: {
        tags: ["Peminjaman"],
        summary: "Memproses pengembalian buku dan mengembalikan stok secara atomik (staf)",
        operationId: "kembalikanBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID transaksi peminjaman.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Pengembalian buku berhasil diproses", {
            $ref: "#/components/schemas/ResponsPeminjaman",
          }),
          "401": responsJson("Belum terautentikasi", { $ref: "#/components/schemas/ResponsError" }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Transaksi tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("Buku sudah dikembalikan sebelumnya", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "isbn", "judul", "penulis", "tahun", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          isbn: { type: "string", minLength: 10, maxLength: 20 },
          judul: { type: "string", minLength: 2, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: "string", maxLength: 80, nullable: true },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0 },
        },
        example: contohBuku,
      },
      BukuBaru: {
        type: "object",
        required: ["isbn", "judul", "penulis"],
        properties: {
          isbn: { type: "string", minLength: 10, maxLength: 20 },
          judul: { type: "string", minLength: 2, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: "string", maxLength: 80 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0 },
        },
        example: {
          isbn: "978-0132350884",
          judul: "Clean Code",
          penulis: "Robert Martin",
          penerbit: "Prentice Hall",
          tahun: 2008,
          stok: 5,
        },
      },
      BukuUpdate: {
        type: "object",
        properties: {
          isbn: { type: "string", minLength: 10, maxLength: 20 },
          judul: { type: "string", minLength: 2, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: "string", maxLength: 80 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0 },
        },
      },
      Anggota: {
        type: "object",
        required: ["id", "nim", "nama", "jurusan", "email"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nim: { type: "string", minLength: 8, maxLength: 15 },
          nama: { type: "string", minLength: 2, maxLength: 80 },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
          email: { type: "string", format: "email" },
        },
      },
      AnggotaBaru: {
        type: "object",
        required: ["nim", "nama", "jurusan", "email"],
        properties: {
          nim: { type: "string", minLength: 8, maxLength: 15 },
          nama: { type: "string", minLength: 2, maxLength: 80 },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
          email: { type: "string", format: "email" },
        },
      },
      PeminjamanBaru: {
        type: "object",
        required: ["bukuId", "anggotaId"],
        properties: {
          bukuId: { type: "integer", minimum: 1 },
          anggotaId: { type: "integer", minimum: 1 },
          jumlah: { type: "integer", minimum: 1, maximum: 10 },
          lamaHari: { type: "integer", minimum: 1, maximum: 30 },
        },
      },
      RegisterInput: {
        type: "object",
        required: ["nama", "nim", "email", "password"],
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 80 },
          nim: { type: "string", minLength: 8, maxLength: 15 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8, maxLength: 72 },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: { type: "object" },
          requestId: { type: "string" },
        },
      },
      ResponsReady: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: { type: "object" },
          requestId: { type: "string" },
        },
      },
      ResponsPengguna: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
          requestId: { type: "string" },
        },
      },
      ResponsLogin: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
          requestId: { type: "string" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
          requestId: { type: "string" },
        },
      },
      ResponsAnggota: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Anggota" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarAnggota: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Anggota" } },
          requestId: { type: "string" },
        },
      },
      ResponsPeminjaman: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarPeminjaman: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array" },
          requestId: { type: "string" },
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          code: {
            type: "string",
            enum: [
              "VALIDATION_ERROR",
              "UNAUTHORIZED",
              "FORBIDDEN",
              "NOT_FOUND",
              "CONFLICT",
              "INTERNAL",
            ],
          },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string" },
        },
      },
    },
  },
};
