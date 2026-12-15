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
  requestBody?: {
    required: boolean;
    content: Record<string, { schema: Skema }>;
  };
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
    responses: Record<string, ResponsDokumen>;
  };
}

const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request yang sama dengan properti requestId pada body.",
    schema: { type: "string", format: "uuid" },
  },
};

const responsJson = (
  deskripsi: string,
  skema: Skema,
  contoh?: unknown
): ResponsDokumen => ({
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
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  tahun: 2008,
  stok: 5,
};

const contohErrorValidasi = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Validasi buku gagal",
  details: ["judul wajib diisi"],
  requestId: "550e8400-e29b-41d4-a716-446655440000",
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Sistem Informasi Perpustakaan",
    version: "1.0.0",
    description:
      "Kontrak resmi API Sistem Informasi Perpustakaan (Buku, Anggota, Autentikasi, dan Kesehatan) oleh Sarah Azkiya (240160221057).",
  },
  servers: [
    {
      url: "http://localhost:3014",
      description: "Server lokal Pertemuan 14",
    },
  ],
  tags: [
    { name: "Kesehatan", description: "Pemeriksaan ketersediaan server dan database" },
    { name: "Autentikasi", description: "Registrasi dan login pengguna berbasis JWT" },
    { name: "Buku", description: "Pengelolaan katalog buku perpustakaan" },
    { name: "Anggota", description: "Pengelolaan data anggota perpustakaan" },
    { name: "Dokumentasi", description: "Penyajian spesifikasi OpenAPI dan UI" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status API dan koneksi database SQLite",
        operationId: "cekKesehatanApi",
        responses: {
          "200": responsJson("API dan database terhubung", {
            $ref: "#/components/schemas/ResponsHealth",
          }),
          "500": responsJson("Kegagalan internal server", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Mendaftarkan akun pengguna baru (default role: mahasiswa)",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterInput" },
            },
          },
        },
        responses: {
          "201": responsJson("Registrasi berhasil", {
            $ref: "#/components/schemas/ResponsPengguna",
          }),
          "400": responsJson(
            "Validasi input gagal atau client mencoba mengirim role",
            { $ref: "#/components/schemas/ResponsError" },
            contohErrorValidasi
          ),
          "409": responsJson("Email atau NIM sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Melakukan autentikasi email dan password untuk memperoleh JWT",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginInput" },
            },
          },
        },
        responses: {
          "200": responsJson("Login berhasil dan token diterbitkan", {
            $ref: "#/components/schemas/ResponsLogin",
          }),
          "400": responsJson("Validasi format email/password gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Email atau password salah", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan daftar buku dengan filter opsional judul dan minStok",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Kata kunci judul buku (case-insensitive).",
            schema: { type: "string", minLength: 1 },
            example: "clean",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimum berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson(
            "Daftar buku berhasil ditampilkan",
            { $ref: "#/components/schemas/ResponsDaftarBuku" },
            {
              success: true,
              message: "Daftar buku berhasil ditampilkan",
              data: [contohBuku],
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            }
          ),
          "400": responsJson(
            "Parameter query tidak valid",
            { $ref: "#/components/schemas/ResponsError" },
            contohErrorValidasi
          ),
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
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Buku berhasil ditambahkan",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              success: true,
              message: "Buku berhasil ditambahkan",
              data: contohBuku,
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            }
          ),
          "400": responsJson(
            "Data masukan tidak valid",
            { $ref: "#/components/schemas/ResponsError" },
            contohErrorValidasi
          ),
          "401": responsJson("Token autentikasi tidak valid atau tidak ada", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "403": responsJson("Role pengguna tidak memiliki izin", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("Buku dengan judul dan penulis sama sudah terdaftar", {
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
            description: "ID numerik buku.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "200": responsJson(
            "Detail buku berhasil ditampilkan",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              success: true,
              message: "Detail buku berhasil ditampilkan",
              data: contohBuku,
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            }
          ),
          "400": responsJson("Parameter id bukan bilangan bulat positif", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus data buku berdasarkan ID (khusus staf)",
        operationId: "hapusBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID numerik buku yang akan dihapus.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus tanpa isi response",
            headers: headerRequestId,
          },
          "400": responsJson("Parameter id tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Token tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "403": responsJson("Hanya role staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "404": responsJson("Buku tidak ditemukan", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/api/anggota": {
      get: {
        tags: ["Anggota"],
        summary: "Menampilkan daftar anggota perpustakaan (wajib login)",
        operationId: "daftarAnggota",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar anggota berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsDaftarAnggota",
          }),
          "401": responsJson("Token tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Mendaftarkan anggota baru perpustakaan (khusus staf)",
        operationId: "tambahAnggota",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaBaru" },
            },
          },
        },
        responses: {
          "201": responsJson("Anggota berhasil didaftarkan", {
            $ref: "#/components/schemas/ResponsAnggota",
          }),
          "400": responsJson("Validasi anggota gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "401": responsJson("Token tidak valid", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "403": responsJson("Hanya staf yang diizinkan", {
            $ref: "#/components/schemas/ResponsError",
          }),
          "409": responsJson("NIM anggota sudah terdaftar", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "tahun", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          penerbit: { type: "string", maxLength: 80, nullable: true },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0 },
        },
        example: contohBuku,
      },
      BukuBaru: {
        type: "object",
        required: ["judul", "penulis"],
        properties: {
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          penerbit: { type: "string", maxLength: 80, description: "Opsional." },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0 },
        },
        example: {
          judul: "Clean Code",
          penulis: "Robert Martin",
          penerbit: "Prentice Hall",
          tahun: 2008,
          stok: 5,
        },
      },
      Anggota: {
        type: "object",
        required: ["id", "nama", "nim", "jurusan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 2, maxLength: 80 },
          nim: { type: "string", minLength: 8, maxLength: 15 },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
        },
        example: {
          id: 1,
          nama: "Sarah Azkiya",
          nim: "240160221057",
          jurusan: "Sistem Informasi",
        },
      },
      AnggotaBaru: {
        type: "object",
        required: ["nama", "nim", "jurusan"],
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 80 },
          nim: { type: "string", minLength: 8, maxLength: 15 },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
        },
        example: {
          nama: "Sarah Azkiya",
          nim: "240160221057",
          jurusan: "Sistem Informasi",
        },
      },
      RegisterInput: {
        type: "object",
        required: ["nama", "nim", "email", "password"],
        properties: {
          nama: { type: "string", minLength: 2 },
          nim: { type: "string", minLength: 8 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
        },
        example: {
          nama: "Sarah Azkiya",
          nim: "240160221057",
          email: "sarah@perpus.test",
          password: "passwordKuat123",
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
        example: {
          email: "sarah@perpus.test",
          password: "passwordKuat123",
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "API dan database terhubung",
          requestId: "550e8400-e29b-41d4-a716-446655440000",
        },
      },
      ResponsPengguna: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            required: ["id", "nama", "nim", "email", "role"],
            properties: {
              id: { type: "integer" },
              nama: { type: "string" },
              nim: { type: "string" },
              email: { type: "string" },
              role: { type: "string" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsLogin: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            required: ["token", "user"],
            properties: {
              token: { type: "string", minLength: 10 },
              user: { type: "object" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Detail buku berhasil ditampilkan",
          data: contohBuku,
          requestId: "550e8400-e29b-41d4-a716-446655440000",
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Daftar buku berhasil ditampilkan",
          data: [contohBuku],
          requestId: "550e8400-e29b-41d4-a716-446655440000",
        },
      },
      ResponsAnggota: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Anggota" },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsDaftarAnggota: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Anggota" } },
          requestId: { type: "string", format: "uuid" },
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
          requestId: { type: "string", format: "uuid" },
        },
        example: contohErrorValidasi,
      },
    },
    responses: {
      ErrorUmum: responsJson(
        "Response kegagalan standar",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorValidasi
      ),
    },
  },
};
