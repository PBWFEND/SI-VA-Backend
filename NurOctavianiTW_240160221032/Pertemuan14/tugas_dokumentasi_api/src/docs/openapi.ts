import type { Skema } from "./skema.ts";

export interface ParameterDokumen {
  name: string;
  in: "path" | "query" | "header";
  required: boolean;
  description: string;
  schema: Skema;
  example?: unknown;
}

export interface ResponsDokumen {
  description: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: {
    "application/json": {
      schema: Skema;
      example?: unknown;
    };
  };
}

export interface OperasiDokumen {
  tags: string[];
  summary: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: {
      "application/json": {
        schema: Skema;
        example?: unknown;
      };
    };
  };
  responses: Record<string, ResponsDokumen | { $ref: string }>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
}

const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request (UUID) yang sama dengan field requestId pada body.",
    schema: { type: "string", format: "uuid" },
  },
};

const responsJson = (
  description: string,
  schema: Skema,
  example?: unknown
): ResponsDokumen => ({
  description,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema,
      ...(example !== undefined ? { example } : {}),
    },
  },
});

const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert C. Martin",
  penerbit: "Prentice Hall",
  tahun: 2008,
  stok: 5,
};

const contohAnggota = {
  id: 1,
  nama: "Nur Octaviani Tri Wulandari",
  nim: "240160221032",
  jurusan: "Sistem Informasi",
};

const contohPengguna = {
  id: 1,
  nim: "240160221032",
  nama: "Nur Octaviani Tri Wulandari",
  email: "octa@perpus.test",
  role: "anggota",
  createdAt: "2026-12-17T07:00:00.000Z",
};

const contohErrorValidasi = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Data tidak valid",
  details: ["Field 'judul' wajib berupa teks dengan panjang 3 sampai 100 karakter"],
  requestId: "11111111-2222-4333-8444-555555555555",
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "REST API Sistem Informasi Perpustakaan",
    version: "1.4.0",
    description:
      "Kontrak API Sistem Informasi Perpustakaan untuk pengelolaan buku, anggota, autentikasi, otorisasi JWT, serta pelaporan error terstandar.",
  },
  servers: [
    {
      url: "http://localhost:3014",
      description: "Server pengembangan lokal",
    },
  ],
  tags: [
    { name: "Kesehatan", description: "Pemeriksaan kesehatan layanan dan koneksi database" },
    { name: "Authentication", description: "Registrasi, login JWT, dan profil akun" },
    { name: "Buku", description: "Pengelolaan koleksi buku perpustakaan" },
    { name: "Anggota", description: "Pengelolaan data anggota perpustakaan" },
    { name: "Dokumentasi", description: "Dokumen OpenAPI dan penampil HTML" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status kesehatan API dan koneksi database",
        operationId: "getHealth",
        responses: {
          "200": responsJson(
            "API dan database terhubung",
            { $ref: "#/components/schemas/ResponsHealth" },
            {
              success: true,
              message: "API dan database terhubung",
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "500": { $ref: "#/components/responses/ResponsInternal" },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Mendaftarkan akun pengguna baru (role default anggota)",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterInput" },
              example: {
                nim: "240160221032",
                nama: "Nur Octaviani Tri Wulandari",
                email: "octa@perpus.test",
                password: "password-kuat-123",
              },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Registrasi akun berhasil",
            { $ref: "#/components/schemas/ResponsRegister" },
            {
              success: true,
              message: "Registrasi berhasil",
              data: contohPengguna,
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "409": { $ref: "#/components/responses/ResponsKonflik" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Memverifikasi kredensial dan menerbitkan JWT access token",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginInput" },
              example: {
                email: "octa@perpus.test",
                password: "password-kuat-123",
              },
            },
          },
        },
        responses: {
          "200": responsJson(
            "Login berhasil dan token diterbitkan",
            { $ref: "#/components/schemas/ResponsLogin" },
            {
              success: true,
              message: "Login berhasil",
              data: {
                token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature",
                pengguna: contohPengguna,
              },
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/protected/me": {
      get: {
        tags: ["Authentication"],
        summary: "Mengambil profil pengguna yang sedang terautentikasi",
        operationId: "getProfilSaya",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson(
            "Profil pengguna berhasil diambil",
            { $ref: "#/components/schemas/ResponsRegister" },
            {
              success: true,
              message: "Profil pengguna berhasil diambil",
              data: contohPengguna,
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
    },
    "/buku": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil daftar buku beserta filter opsional",
        operationId: "getDaftarBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Filter judul buku secara parsial (maksimal 100 karakter).",
            schema: { type: "string", maxLength: 100 },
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
            "Daftar buku berhasil diambil",
            { $ref: "#/components/schemas/ResponsDaftarBuku" },
            {
              success: true,
              total: 1,
              data: [contohBuku],
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru (khusus admin dan petugas)",
        operationId: "tambahBuku",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: {
                judul: "Clean Code",
                penulis: "Robert C. Martin",
                penerbit: "Prentice Hall",
                tahun: 2008,
                stok: 5,
              },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Data buku berhasil ditambahkan",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              success: true,
              message: "Data buku berhasil ditambahkan",
              data: contohBuku,
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail buku berdasarkan ID",
        operationId: "getDetailBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "200": responsJson(
            "Detail buku berhasil diambil",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              success: true,
              data: contohBuku,
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Memperbarui sebagian data buku (khusus admin dan petugas)",
        operationId: "ubahBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuUpdate" },
              example: { stok: 10, penerbit: "Pearson" },
            },
          },
        },
        responses: {
          "200": responsJson(
            "Data buku berhasil diperbarui",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              success: true,
              message: "Data buku berhasil diperbarui",
              data: { ...contohBuku, stok: 10, penerbit: "Pearson" },
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus data buku berdasarkan ID (khusus admin dan petugas)",
        operationId: "hapusBuku",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Data buku berhasil dihapus tanpa response body",
            headers: headerRequestId,
          },
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
    },
    "/anggota": {
      get: {
        tags: ["Anggota"],
        summary: "Mengambil seluruh daftar anggota perpustakaan (admin & petugas)",
        operationId: "getDaftarAnggota",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson(
            "Daftar anggota berhasil diambil",
            { $ref: "#/components/schemas/ResponsDaftarAnggota" },
            {
              success: true,
              total: 1,
              data: [contohAnggota],
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Menambahkan data anggota perpustakaan baru (admin & petugas)",
        operationId: "tambahAnggota",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaBaru" },
              example: {
                nama: "Nur Octaviani Tri Wulandari",
                nim: "240160221032",
                jurusan: "Sistem Informasi",
              },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Anggota berhasil ditambahkan",
            { $ref: "#/components/schemas/ResponsAnggota" },
            {
              success: true,
              message: "Anggota berhasil ditambahkan",
              data: contohAnggota,
              requestId: "11111111-2222-4333-8444-555555555555",
            }
          ),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "409": { $ref: "#/components/responses/ResponsKonflik" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/anggota/{id}": {
      delete: {
        tags: ["Anggota"],
        summary: "Menghapus data anggota perpustakaan (khusus admin)",
        operationId: "hapusAnggota",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Data anggota berhasil dihapus tanpa response body",
            headers: headerRequestId,
          },
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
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
          judul: { type: "string", minLength: 3, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: ["string", "null"], maxLength: 80 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
        example: contohBuku,
      },
      BukuBaru: {
        type: "object",
        required: ["judul", "penulis", "tahun", "stok"],
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: "string", minLength: 1, maxLength: 80, description: "Opsional" },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
        example: {
          judul: "Clean Code",
          penulis: "Robert C. Martin",
          penerbit: "Prentice Hall",
          tahun: 2008,
          stok: 5,
        },
      },
      BukuUpdate: {
        type: "object",
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 100 },
          penulis: { type: "string", minLength: 2, maxLength: 80 },
          penerbit: { type: "string", minLength: 1, maxLength: 80 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
        example: { stok: 10, penerbit: "Pearson" },
      },
      Anggota: {
        type: "object",
        required: ["id", "nama", "nim", "jurusan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          nim: { type: "string", pattern: "^\\d{8,15}$" },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
        },
        example: contohAnggota,
      },
      AnggotaBaru: {
        type: "object",
        required: ["nama", "nim", "jurusan"],
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100 },
          nim: { type: "string", pattern: "^\\d{8,15}$" },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
        },
        example: {
          nama: "Nur Octaviani Tri Wulandari",
          nim: "240160221032",
          jurusan: "Sistem Informasi",
        },
      },
      RegisterInput: {
        type: "object",
        required: ["nim", "nama", "email", "password"],
        properties: {
          nim: { type: "string", pattern: "^\\d{8,15}$" },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email", maxLength: 120 },
          password: { type: "string", minLength: 8, maxLength: 128 },
        },
        example: {
          nim: "240160221032",
          nama: "Nur Octaviani Tri Wulandari",
          email: "octa@perpus.test",
          password: "password-kuat-123",
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1, maxLength: 128 },
        },
        example: {
          email: "octa@perpus.test",
          password: "password-kuat-123",
        },
      },
      PenggunaPublik: {
        type: "object",
        required: ["id", "nim", "nama", "email", "role"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nim: { type: "string" },
          nama: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["admin", "petugas", "anggota"] },
          createdAt: { type: "string", format: "date-time" },
        },
        example: contohPengguna,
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
          requestId: "11111111-2222-4333-8444-555555555555",
        },
      },
      ResponsRegister: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/PenggunaPublik" },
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
            required: ["token", "pengguna"],
            properties: {
              token: { type: "string" },
              pengguna: { $ref: "#/components/schemas/PenggunaPublik" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "total", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          total: { type: "integer", minimum: 0 },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Buku" },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsDaftarAnggota: {
        type: "object",
        required: ["success", "total", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          total: { type: "integer", minimum: 0 },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Anggota" },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsAnggota: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Anggota" },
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
              "PAYLOAD_TOO_LARGE",
              "RATE_LIMITED",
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
      ResponsValidasi: responsJson(
        "Input atau parameter tidak memenuhi aturan validasi",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorValidasi
      ),
      ResponsUnauthorized: responsJson(
        "Token tidak ditemukan, rusak, kedaluwarsa, atau kredensial salah",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "UNAUTHORIZED",
          message: "Token tidak ditemukan",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
      ResponsForbidden: responsJson(
        "Role pengguna tidak memiliki izin untuk operasi ini",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "FORBIDDEN",
          message: "Anda tidak memiliki izin untuk endpoint ini",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
      ResponsTidakDitemukan: responsJson(
        "Resource atau endpoint tidak ditemukan",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "NOT_FOUND",
          message: "Data buku dengan ID '999999' tidak ditemukan",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
      ResponsKonflik: responsJson(
        "Duplikasi nilai unik pada database (email atau NIM)",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "CONFLICT",
          message: "Data dengan nilai unik tersebut sudah terdaftar",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
      ResponsRateLimited: responsJson(
        "Terlalu banyak permintaan dalam jendela waktu tertentu",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "RATE_LIMITED",
          message: "Terlalu banyak permintaan, coba lagi nanti",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
      ResponsInternal: responsJson(
        "Kesalahan tak terduga di sisi server",
        { $ref: "#/components/schemas/ResponsError" },
        {
          success: false,
          code: "INTERNAL",
          message: "Terjadi kesalahan pada server",
          requestId: "11111111-2222-4333-8444-555555555555",
        }
      ),
    },
  },
};
