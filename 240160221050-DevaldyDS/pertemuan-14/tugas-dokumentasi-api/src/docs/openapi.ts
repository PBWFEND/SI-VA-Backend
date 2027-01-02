import { MAX_INT32 } from "../validation/buku.validation.js";
import type {
  DokumenOpenAPI,
  HeaderDokumen,
  ResponsDokumen,
  Skema,
} from "./skema.js";

const headerRequestId: Record<string, HeaderDokumen> = {
  "X-Request-Id": {
    description:
      "Pengenal unik request berbentuk UUID v4; nilainya sama dengan field requestId pada response body JSON.",
    schema: { type: "string", format: "uuid" },
  },
};

const responsJson = (
  deskripsi: string,
  skema: Skema,
  contoh?: unknown,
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

const contohUuid = "11111111-1111-4111-8111-111111111111";

const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  tahun: 2008,
  stok: 5,
};

const contohBukuBaru = {
  judul: "Clean Code",
  penulis: "Robert Martin",
  tahun: 2008,
  stok: 5,
};

const contohBukuUpdate = {
  stok: 10,
};

const contohUser = {
  id: 1,
  email: "mhs@example.com",
  role: "mahasiswa",
  createdAt: "2027-01-02T05:00:00.000Z",
};

const contohKredensial = {
  email: "mhs@example.com",
  password: "Password123!",
};

const contohResponsHealth = {
  success: true,
  message: "API berjalan dengan baik",
  requestId: contohUuid,
};

const contohResponsBuku = {
  success: true,
  message: "Berhasil mengambil detail buku",
  data: contohBuku,
  requestId: contohUuid,
};

const contohResponsDaftarBuku = {
  success: true,
  message: "Berhasil mengambil daftar buku",
  data: [contohBuku],
  requestId: contohUuid,
};

const contohResponsRegister = {
  success: true,
  message: "Registrasi berhasil",
  data: contohUser,
  requestId: contohUuid,
};

const contohResponsLogin = {
  success: true,
  message: "Login berhasil",
  data: {
    user: contohUser,
    accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature",
  },
  requestId: contohUuid,
};

const contohErrorValidasi = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Validasi input gagal",
  details: [
    { field: "judul", message: "Judul harus terdiri dari 3-150 karakter" },
  ],
  requestId: contohUuid,
};

const contohErrorUnauthorized = {
  success: false,
  code: "UNAUTHORIZED",
  message: "Access token tidak ditemukan",
  requestId: contohUuid,
};

const contohErrorForbidden = {
  success: false,
  code: "FORBIDDEN",
  message: "Kamu tidak memiliki izin untuk mengakses endpoint ini",
  requestId: contohUuid,
};

const contohErrorNotFound = {
  success: false,
  code: "NOT_FOUND",
  message: "Buku dengan id 999 tidak ditemukan",
  requestId: contohUuid,
};

const contohErrorConflict = {
  success: false,
  code: "CONFLICT",
  message: "Data dengan nilai unik tersebut sudah ada",
  requestId: contohUuid,
};

const contohErrorPayloadBesar = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Ukuran request terlalu besar. Maksimal 10 KB.",
  requestId: contohUuid,
};

const contohErrorRateLimit = {
  success: false,
  code: "TOO_MANY_REQUESTS",
  message: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
  requestId: contohUuid,
};

const contohErrorInternal = {
  success: false,
  code: "INTERNAL",
  message: "Terjadi kesalahan pada server",
  requestId: contohUuid,
};

const paramIdBuku = {
  name: "id",
  in: "path" as const,
  required: true,
  description: `ID buku berupa bilangan bulat positif (1-${MAX_INT32}).`,
  schema: { type: "string" as const, pattern: "^[1-9]\\d*$" },
  example: "1",
};

const securityBearer = [{ BearerAuth: [] }];

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "REST API Manajemen Buku",
    version: "1.0.0",
    description:
      "Kontrak OpenAPI 3.1 untuk mini project REST API Manajemen Buku (Express 5, TypeScript, Prisma ORM, SQLite) dengan autentikasi JWT HS256, otorisasi berbasis role (RBAC), error handler terpusat, dan korelasi X-Request-Id.",
  },
  servers: [
    {
      url: "http://localhost:3008",
      description: "Server lokal pengembangan",
    },
  ],
  tags: [
    {
      name: "Kesehatan",
      description: "Pemeriksaan ketersediaan layanan API.",
    },
    {
      name: "Autentikasi",
      description: "Registrasi akun pengguna dan pembuatan JWT access token.",
    },
    {
      name: "Buku",
      description:
        "Operasi CRUD koleksi buku (wajib Bearer JWT; ubah/hapus khusus admin).",
    },
    {
      name: "Dokumentasi",
      description: "Penyajian spesifikasi OpenAPI JSON dan penampil HTML.",
    },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status layanan API",
        operationId: "getHealth",
        responses: {
          "200": responsJson(
            "API berjalan dengan baik.",
            { $ref: "#/components/schemas/ResponsHealth" },
            contohResponsHealth,
          ),
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Mendaftarkan akun pengguna baru",
        description:
          "Membuat akun baru dengan role default mahasiswa. Password di-hash menggunakan bcryptjs dan tidak pernah dikembalikan pada response.",
        operationId: "registerUser",
        requestBody: {
          required: true,
          description: "Kredensial akun baru tanpa field tambahan.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
              example: contohKredensial,
            },
          },
        },
        responses: {
          "201": responsJson(
            "Registrasi berhasil.",
            { $ref: "#/components/schemas/ResponsUser" },
            contohResponsRegister,
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "409": { $ref: "#/components/responses/Conflict" },
          "413": { $ref: "#/components/responses/PayloadTooLarge" },
          "429": { $ref: "#/components/responses/TooManyRequests" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Masuk dan mendapatkan access token JWT",
        description:
          "Memverifikasi email dan password lalu mengembalikan token HS256 (masa berlaku default 15m).",
        operationId: "loginUser",
        requestBody: {
          required: true,
          description: "Email dan password akun yang sudah terdaftar.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
              example: contohKredensial,
            },
          },
        },
        responses: {
          "200": responsJson(
            "Login berhasil.",
            { $ref: "#/components/schemas/ResponsLogin" },
            contohResponsLogin,
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "413": { $ref: "#/components/responses/PayloadTooLarge" },
          "429": { $ref: "#/components/responses/TooManyRequests" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/buku": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil daftar seluruh buku",
        description:
          "Dapat disaring dengan query minStok. Wajib menyertakan Bearer token valid.",
        operationId: "getDaftarBuku",
        security: securityBearer,
        parameters: [
          {
            name: "minStok",
            in: "query",
            required: false,
            description: `Stok minimum berupa teks bilangan bulat non-negatif (0-${MAX_INT32}).`,
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson(
            "Daftar buku berhasil diambil.",
            { $ref: "#/components/schemas/ResponsDaftarBuku" },
            contohResponsDaftarBuku,
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru",
        description:
          "Hanya dapat diakses oleh role admin. Kombinasi judul dan penulis bersifat unik (Prisma P2002 dipetakan menjadi 409 CONFLICT). Dibatasi rate limit 3 request / 10 detik.",
        operationId: "tambahBuku",
        security: securityBearer,
        requestBody: {
          required: true,
          description: "Data buku baru tanpa field tambahan.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: contohBukuBaru,
            },
          },
        },
        responses: {
          "201": responsJson(
            "Buku berhasil ditambahkan.",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              ...contohResponsBuku,
              message: "Buku berhasil ditambahkan",
            },
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "409": { $ref: "#/components/responses/Conflict" },
          "413": { $ref: "#/components/responses/PayloadTooLarge" },
          "429": { $ref: "#/components/responses/TooManyRequests" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail satu buku berdasarkan ID",
        operationId: "getBukuById",
        security: securityBearer,
        parameters: [paramIdBuku],
        responses: {
          "200": responsJson(
            "Detail buku berhasil diambil.",
            { $ref: "#/components/schemas/ResponsBuku" },
            contohResponsBuku,
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Memperbarui sebagian data buku",
        description:
          "Hanya dapat diakses oleh role admin. Minimal satu field wajib dikirim dan field asing ditolak.",
        operationId: "ubahBuku",
        security: securityBearer,
        parameters: [paramIdBuku],
        requestBody: {
          required: true,
          description: "Minimal satu field buku yang ingin diperbarui.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuUpdate" },
              example: contohBukuUpdate,
            },
          },
        },
        responses: {
          "200": responsJson(
            "Buku berhasil diperbarui.",
            { $ref: "#/components/schemas/ResponsBuku" },
            {
              ...contohResponsBuku,
              message: "Buku berhasil diperbarui",
              data: { ...contohBuku, stok: 10 },
            },
          ),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
          "413": { $ref: "#/components/responses/PayloadTooLarge" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus buku berdasarkan ID",
        description:
          "Hanya dapat diakses oleh role admin. Mengembalikan 204 tanpa response body bila berhasil.",
        operationId: "hapusBuku",
        security: securityBearer,
        parameters: [paramIdBuku],
        responses: {
          "204": {
            description: "Buku berhasil dihapus tanpa body response.",
            headers: headerRequestId,
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Mengambil dokumen kontrak OpenAPI 3.1 dalam format JSON",
        operationId: "getOpenApiJson",
        responses: {
          "200": responsJson(
            "Dokumen OpenAPI berhasil dikirim (Cache-Control: no-store).",
            { type: "object" },
          ),
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Menampilkan halaman HTML dokumentasi API",
        operationId: "getDocsPage",
        responses: {
          "200": {
            description: "Halaman HTML daftar endpoint API.",
            headers: headerRequestId,
            content: {
              "text/html": {
                schema: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Masukkan JWT access token dari endpoint POST /auth/login.",
      },
    },
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "tahun", "stok"],
        additionalProperties: false,
        properties: {
          id: { type: "integer", minimum: 1, maximum: MAX_INT32 },
          judul: { type: "string", minLength: 3, maxLength: 150 },
          penulis: { type: "string", minLength: 3, maxLength: 100 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: MAX_INT32 },
        },
        example: contohBuku,
      },
      BukuBaru: {
        type: "object",
        required: ["judul", "penulis", "tahun"],
        additionalProperties: false,
        properties: {
          judul: {
            type: "string",
            minLength: 3,
            maxLength: 150,
            description: "Judul buku (spasi awal/akhir dibuang otomatis).",
          },
          penulis: {
            type: "string",
            minLength: 3,
            maxLength: 100,
            description: "Nama penulis (spasi awal/akhir dibuang otomatis).",
          },
          tahun: {
            type: "integer",
            minimum: 1000,
            maximum: 2100,
            description: "Tahun terbit buku.",
          },
          stok: {
            type: "integer",
            minimum: 0,
            maximum: MAX_INT32,
            default: 0,
            description: "Opsional; nilai awal di database adalah 0.",
          },
        },
        example: contohBukuBaru,
      },
      BukuUpdate: {
        type: "object",
        minProperties: 1,
        additionalProperties: false,
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 150 },
          penulis: { type: "string", minLength: 3, maxLength: 100 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: MAX_INT32 },
        },
        example: contohBukuUpdate,
      },
      User: {
        type: "object",
        required: ["id", "email", "role", "createdAt"],
        additionalProperties: false,
        properties: {
          id: { type: "integer", minimum: 1, maximum: MAX_INT32 },
          email: { type: "string", format: "email", maxLength: 254 },
          role: { type: "string", enum: ["admin", "mahasiswa"] },
          createdAt: { type: "string", format: "date-time" },
        },
        example: contohUser,
      },
      RegisterRequest: {
        type: "object",
        required: ["email", "password"],
        additionalProperties: false,
        properties: {
          email: { type: "string", format: "email", maxLength: 254 },
          password: { type: "string", minLength: 8, maxLength: 72 },
        },
        example: contohKredensial,
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        additionalProperties: false,
        properties: {
          email: { type: "string", format: "email", maxLength: 254 },
          password: { type: "string", minLength: 1, maxLength: 72 },
        },
        example: contohKredensial,
      },
      DetailError: {
        type: "object",
        required: ["field", "message"],
        additionalProperties: false,
        properties: {
          field: { type: "string" },
          message: { type: "string" },
        },
        example: {
          field: "judul",
          message: "Judul harus terdiri dari 3-150 karakter",
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsHealth,
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsBuku,
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Buku" },
          },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsDaftarBuku,
      },
      ResponsUser: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/User" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsRegister,
      },
      DataLogin: {
        type: "object",
        required: ["user", "accessToken"],
        additionalProperties: false,
        properties: {
          user: { $ref: "#/components/schemas/User" },
          accessToken: { type: "string", minLength: 1 },
        },
        example: contohResponsLogin.data,
      },
      ResponsLogin: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/DataLogin" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsLogin,
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [false] },
          code: {
            type: "string",
            enum: [
              "VALIDATION_ERROR",
              "UNAUTHORIZED",
              "FORBIDDEN",
              "NOT_FOUND",
              "CONFLICT",
              "TOO_MANY_REQUESTS",
              "INTERNAL",
            ],
          },
          message: { type: "string" },
          details: {
            type: "array",
            items: { $ref: "#/components/schemas/DetailError" },
          },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohErrorValidasi,
      },
    },
    responses: {
      BadRequest: responsJson(
        "Masukan tidak valid atau body JSON rusak.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorValidasi,
      ),
      Unauthorized: responsJson(
        "Autentikasi gagal atau access token tidak valid/kedaluwarsa.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorUnauthorized,
      ),
      Forbidden: responsJson(
        "Role tidak diizinkan atau origin CORS ditolak.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorForbidden,
      ),
      NotFound: responsJson(
        "Resource atau endpoint tidak ditemukan.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorNotFound,
      ),
      Conflict: responsJson(
        "Konflik data unik (email atau pasangan judul+penulis sudah ada).",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorConflict,
      ),
      PayloadTooLarge: responsJson(
        "Ukuran body JSON melebihi batas maksimal 10 KB.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorPayloadBesar,
      ),
      TooManyRequests: responsJson(
        "Jumlah request melebihi batas rate limit.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorRateLimit,
      ),
      InternalError: responsJson(
        "Kesalahan internal server.",
        { $ref: "#/components/schemas/ResponsError" },
        contohErrorInternal,
      ),
    },
  },
};
