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
  info: { title: string; version: string; description: string };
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
    version: "1.0.0",
    description:
      "Final Project Backend UAS — REST API Sistem Informasi Perpustakaan (CRUD Buku, CRUD Anggota, Authentication scrypt, Authorization JWT RBAC, Keamanan API, Observability, Health/Readiness, dan OpenAPI 3.1).",
  },
  servers: [{ url: "http://localhost:3016", description: "Server lokal UAS" }],
  tags: [
    { name: "Kesehatan", description: "Liveness (/health), readiness (/ready), dan /api/health" },
    { name: "Authentication", description: "Registrasi, login JWT, dan endpoint profil terlindungi" },
    { name: "Buku", description: "Pengelolaan koleksi buku perpustakaan" },
    { name: "Anggota", description: "Pengelolaan data anggota perpustakaan" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Liveness probe aplikasi",
        operationId: "getLiveness",
        responses: {
          "200": responsJson("Proses aplikasi berjalan", { $ref: "#/components/schemas/ResponsLiveness" }),
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Readiness probe aplikasi dan koneksi SQLite",
        operationId: "getReadiness",
        responses: {
          "200": responsJson("Aplikasi siap menerima trafik", { $ref: "#/components/schemas/ResponsReadiness" }),
          "503": responsJson("Aplikasi belum siap menerima trafik", { $ref: "#/components/schemas/ResponsReadiness" }),
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Pemeriksaan kesehatan API dan koneksi database",
        operationId: "getApiHealth",
        responses: {
          "200": responsJson("API dan database terhubung", { $ref: "#/components/schemas/ResponsHealth" }),
          "500": { $ref: "#/components/responses/ResponsInternal" },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Mendaftarkan akun baru (role default anggota)",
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
          "201": responsJson("Registrasi berhasil", { $ref: "#/components/schemas/ResponsRegister" }),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "409": { $ref: "#/components/responses/ResponsKonflik" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Autentikasi kredensial dan penerbitan JWT access token",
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
          "200": responsJson("Login berhasil dan token diterbitkan", { $ref: "#/components/schemas/ResponsLogin" }),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/protected/me": {
      get: {
        tags: ["Authentication"],
        summary: "Mengambil profil pengguna terautentikasi",
        operationId: "getProfilSaya",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Profil pengguna berhasil diambil", { $ref: "#/components/schemas/ResponsRegister" }),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
    },
    "/protected/petugas": {
      get: {
        tags: ["Authentication"],
        summary: "Endpoint khusus role admin dan petugas",
        operationId: "getAreaPetugas",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Akses area petugas berhasil", { $ref: "#/components/schemas/ResponsUmum" }),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
        },
      },
    },
    "/protected/pengguna": {
      get: {
        tags: ["Authentication"],
        summary: "Mengambil daftar seluruh akun pengguna (khusus admin)",
        operationId: "getDaftarPengguna",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar pengguna berhasil diambil", { $ref: "#/components/schemas/ResponsDaftarPengguna" }),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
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
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimum berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Daftar buku berhasil diambil", { $ref: "#/components/schemas/ResponsDaftarBuku" }),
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
            },
          },
        },
        responses: {
          "201": responsJson("Data buku berhasil ditambahkan", { $ref: "#/components/schemas/ResponsBuku" }),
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
          },
        ],
        responses: {
          "200": responsJson("Detail buku berhasil diambil", { $ref: "#/components/schemas/ResponsBuku" }),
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
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuUpdate" },
            },
          },
        },
        responses: {
          "200": responsJson("Data buku berhasil diperbarui", { $ref: "#/components/schemas/ResponsBuku" }),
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
          },
        ],
        responses: {
          "204": { description: "Data buku berhasil dihapus", headers: headerRequestId },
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
        summary: "Mengambil daftar anggota perpustakaan (admin & petugas)",
        operationId: "getDaftarAnggota",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar anggota berhasil diambil", { $ref: "#/components/schemas/ResponsDaftarAnggota" }),
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Menambahkan anggota perpustakaan baru (admin & petugas)",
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
          "201": responsJson("Anggota berhasil ditambahkan", { $ref: "#/components/schemas/ResponsAnggota" }),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "409": { $ref: "#/components/responses/ResponsKonflik" },
          "429": { $ref: "#/components/responses/ResponsRateLimited" },
        },
      },
    },
    "/anggota/{id}": {
      get: {
        tags: ["Anggota"],
        summary: "Mengambil detail anggota berdasarkan ID (admin & petugas)",
        operationId: "getDetailAnggota",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
          },
        ],
        responses: {
          "200": responsJson("Detail anggota berhasil diambil", { $ref: "#/components/schemas/ResponsAnggota" }),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
        },
      },
      patch: {
        tags: ["Anggota"],
        summary: "Memperbarui sebagian data anggota (admin & petugas)",
        operationId: "ubahAnggota",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaUpdate" },
            },
          },
        },
        responses: {
          "200": responsJson("Data anggota berhasil diperbarui", { $ref: "#/components/schemas/ResponsAnggota" }),
          "400": { $ref: "#/components/responses/ResponsValidasi" },
          "401": { $ref: "#/components/responses/ResponsUnauthorized" },
          "403": { $ref: "#/components/responses/ResponsForbidden" },
          "404": { $ref: "#/components/responses/ResponsTidakDitemukan" },
          "409": { $ref: "#/components/responses/ResponsKonflik" },
        },
      },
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
          },
        ],
        responses: {
          "204": { description: "Data anggota berhasil dihapus", headers: headerRequestId },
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
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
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
          penerbit: { type: "string", minLength: 1, maxLength: 80 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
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
      },
      AnggotaUpdate: {
        type: "object",
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100 },
          nim: { type: "string", pattern: "^\\d{8,15}$" },
          jurusan: { type: "string", minLength: 2, maxLength: 80 },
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
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1, maxLength: 128 },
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
      ResponsUmum: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsLiveness: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: {
            type: "object",
            required: ["status", "aplikasi", "versi", "uptimeDetik", "waktu"],
            properties: {
              status: { type: "string", enum: ["up"] },
              aplikasi: { type: "string" },
              versi: { type: "string" },
              uptimeDetik: { type: "number", minimum: 0 },
              waktu: { type: "string", format: "date-time" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsReadiness: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: {
            type: "object",
            required: ["status", "lingkungan", "database", "uptimeDetik", "waktu"],
            properties: {
              status: { type: "string", enum: ["siap", "belum siap"] },
              lingkungan: { type: "string" },
              database: { type: "string", enum: ["terhubung", "gagal"] },
              uptimeDetik: { type: "number", minimum: 0 },
              waktu: { type: "string", format: "date-time" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          versi: { type: "string" },
          requestId: { type: "string", format: "uuid" },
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
      ResponsDaftarPengguna: {
        type: "object",
        required: ["success", "total", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          total: { type: "integer", minimum: 0 },
          data: { type: "array", items: { $ref: "#/components/schemas/PenggunaPublik" } },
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
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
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
          data: { type: "array", items: { $ref: "#/components/schemas/Anggota" } },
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
      ResponsValidasi: responsJson("Input tidak valid", { $ref: "#/components/schemas/ResponsError" }, contohErrorValidasi),
      ResponsUnauthorized: responsJson("Autentikasi diperlukan atau gagal", { $ref: "#/components/schemas/ResponsError" }),
      ResponsForbidden: responsJson("Hak akses role tidak mencukupi", { $ref: "#/components/schemas/ResponsError" }),
      ResponsTidakDitemukan: responsJson("Resource atau endpoint tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }),
      ResponsKonflik: responsJson("Duplikasi nilai unik", { $ref: "#/components/schemas/ResponsError" }),
      ResponsRateLimited: responsJson("Terlalu banyak permintaan", { $ref: "#/components/schemas/ResponsError" }),
      ResponsInternal: responsJson("Kesalahan internal server", { $ref: "#/components/schemas/ResponsError" }),
    },
  },
};
