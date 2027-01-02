import { MAX_INT32 } from "../validation/buku.validation.js";
import type { DokumenOpenAPI, HeaderDokumen, ResponsDokumen, Skema } from "./skema.js";

const headerRequestId: Record<string, HeaderDokumen> = {
  "X-Request-Id": {
    description: "Pengenal unik request UUID v4; sama dengan requestId di response JSON.",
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

const contohUuid = "11111111-1111-4111-8111-111111111111";
const contohBuku = { id: 1, judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 5 };
const contohBukuBaru = { judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 5 };
const contohBukuUpdate = { stok: 10 };
const contohUser = { id: 1, email: "mhs@example.com", role: "mahasiswa", createdAt: "2027-01-02T05:00:00.000Z" };
const contohKredensial = { email: "mhs@example.com", password: "Password123!" };
const contohResponsHealth = { success: true, message: "API berjalan dengan baik", requestId: contohUuid };
const contohDataSiap = { status: "siap", lingkungan: "development", versi: "1.0.0", uptimeDetik: 12, database: "terhubung" };
const contohDataBelumSiap = { status: "belum_siap", lingkungan: "development", versi: "1.0.0", uptimeDetik: 12, database: "terputus" };
const contohResponsReady = { success: true, data: contohDataSiap, requestId: contohUuid };
const contohResponsReadyGagal = { success: false, code: "SERVICE_UNAVAILABLE", message: "Layanan belum siap menerima trafik", data: contohDataBelumSiap, requestId: contohUuid };
const contohResponsBuku = { success: true, message: "Berhasil mengambil detail buku", data: contohBuku, requestId: contohUuid };
const contohResponsDaftarBuku = { success: true, message: "Berhasil mengambil daftar buku", data: [contohBuku], requestId: contohUuid };
const contohResponsRegister = { success: true, message: "Registrasi berhasil", data: contohUser, requestId: contohUuid };
const contohResponsLogin = { success: true, message: "Login berhasil", data: { user: contohUser, accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature" }, requestId: contohUuid };
const contohErrorValidasi = { success: false, code: "VALIDATION_ERROR", message: "Validasi input gagal", details: [{ field: "judul", message: "Judul harus terdiri dari 3-150 karakter" }], requestId: contohUuid };
const contohErrorUnauthorized = { success: false, code: "UNAUTHORIZED", message: "Access token tidak ditemukan", requestId: contohUuid };
const contohErrorForbidden = { success: false, code: "FORBIDDEN", message: "Kamu tidak memiliki izin untuk mengakses endpoint ini", requestId: contohUuid };
const contohErrorNotFound = { success: false, code: "NOT_FOUND", message: "Buku dengan id 999 tidak ditemukan", requestId: contohUuid };
const contohErrorConflict = { success: false, code: "CONFLICT", message: "Data dengan nilai unik tersebut sudah ada", requestId: contohUuid };
const contohErrorPayloadBesar = { success: false, code: "VALIDATION_ERROR", message: "Ukuran request terlalu besar. Maksimal 10 KB.", requestId: contohUuid };
const contohErrorRateLimit = { success: false, code: "TOO_MANY_REQUESTS", message: "Terlalu banyak permintaan. Silakan coba lagi nanti.", requestId: contohUuid };
const contohErrorInternal = { success: false, code: "INTERNAL", message: "Terjadi kesalahan pada server", requestId: contohUuid };

const paramIdBuku = {
  name: "id",
  in: "path" as const,
  required: true,
  description: `ID buku bilangan bulat positif (1-${MAX_INT32}).`,
  schema: { type: "string" as const, pattern: "^[1-9]\\d*$" },
  example: "1",
};

const securityBearer = [{ BearerAuth: [] }];

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "REST API Manajemen Buku",
    version: "1.0.0",
    description: "Kontrak OpenAPI 3.1 Final Project UAS REST API Manajemen Buku (Express 5, TypeScript, Prisma ORM, SQLite).",
  },
  servers: [{ url: "http://localhost:3008", description: "Server lokal" }],
  tags: [
    { name: "Kesehatan", description: "Liveness (/health) dan readiness (/ready)." },
    { name: "Autentikasi", description: "Registrasi dan login JWT." },
    { name: "Buku", description: "CRUD buku dengan autentikasi JWT dan RBAC." },
    { name: "Dokumentasi", description: "OpenAPI JSON dan penampil HTML." },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa liveness layanan API",
        operationId: "getHealth",
        responses: {
          "200": responsJson("API berjalan.", { $ref: "#/components/schemas/ResponsHealth" }, contohResponsHealth),
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa readiness dan koneksi database",
        operationId: "getReady",
        responses: {
          "200": responsJson("Siap menerima trafik.", { $ref: "#/components/schemas/ResponsReady" }, contohResponsReady),
          "403": { $ref: "#/components/responses/Forbidden" },
          "503": { $ref: "#/components/responses/ServiceUnavailable" },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Mendaftarkan akun baru (role mahasiswa)",
        operationId: "registerUser",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
              example: contohKredensial,
            },
          },
        },
        responses: {
          "201": responsJson("Registrasi berhasil.", { $ref: "#/components/schemas/ResponsUser" }, contohResponsRegister),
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
        summary: "Masuk dan mendapatkan JWT access token",
        operationId: "loginUser",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
              example: contohKredensial,
            },
          },
        },
        responses: {
          "200": responsJson("Login berhasil.", { $ref: "#/components/schemas/ResponsLogin" }, contohResponsLogin),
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
        summary: "Mengambil daftar buku",
        operationId: "getDaftarBuku",
        security: securityBearer,
        parameters: [
          {
            name: "minStok",
            in: "query",
            required: false,
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson("Daftar buku.", { $ref: "#/components/schemas/ResponsDaftarBuku" }, contohResponsDaftarBuku),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru (khusus admin)",
        operationId: "tambahBuku",
        security: securityBearer,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: contohBukuBaru,
            },
          },
        },
        responses: {
          "201": responsJson("Buku ditambahkan.", { $ref: "#/components/schemas/ResponsBuku" }, { ...contohResponsBuku, message: "Buku berhasil ditambahkan" }),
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
        summary: "Mengambil detail satu buku",
        operationId: "getBukuById",
        security: securityBearer,
        parameters: [paramIdBuku],
        responses: {
          "200": responsJson("Detail buku.", { $ref: "#/components/schemas/ResponsBuku" }, contohResponsBuku),
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Memperbarui sebagian data buku (khusus admin)",
        operationId: "ubahBuku",
        security: securityBearer,
        parameters: [paramIdBuku],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuUpdate" },
              example: contohBukuUpdate,
            },
          },
        },
        responses: {
          "200": responsJson("Buku diperbarui.", { $ref: "#/components/schemas/ResponsBuku" }, { ...contohResponsBuku, message: "Buku berhasil diperbarui", data: { ...contohBuku, stok: 10 } }),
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
        summary: "Menghapus buku (khusus admin)",
        operationId: "hapusBuku",
        security: securityBearer,
        parameters: [paramIdBuku],
        responses: {
          "204": { description: "Buku dihapus tanpa body.", headers: headerRequestId },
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
        summary: "Mengambil kontrak OpenAPI 3.1 JSON",
        operationId: "getOpenApiJson",
        responses: { "200": responsJson("Dokumen OpenAPI.", { type: "object" }) },
      },
    },
    "/docs": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Menampilkan halaman HTML dokumentasi API",
        operationId: "getDocsPage",
        responses: {
          "200": {
            description: "Halaman HTML daftar endpoint.",
            headers: headerRequestId,
            content: { "text/html": { schema: { type: "string" } } },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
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
          judul: { type: "string", minLength: 3, maxLength: 150 },
          penulis: { type: "string", minLength: 3, maxLength: 100 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: MAX_INT32, default: 0 },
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
        properties: { field: { type: "string" }, message: { type: "string" } },
        example: { field: "judul", message: "Judul harus terdiri dari 3-150 karakter" },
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
      DataKesiapan: {
        type: "object",
        required: ["status", "lingkungan", "versi", "uptimeDetik", "database"],
        additionalProperties: false,
        properties: {
          status: { type: "string", enum: ["siap"] },
          lingkungan: { type: "string", enum: ["development", "test", "production"] },
          versi: { type: "string", minLength: 1 },
          uptimeDetik: { type: "integer", minimum: 0 },
          database: { type: "string", enum: ["terhubung"] },
        },
        example: contohDataSiap,
      },
      DataBelumSiap: {
        type: "object",
        required: ["status", "lingkungan", "versi", "uptimeDetik", "database"],
        additionalProperties: false,
        properties: {
          status: { type: "string", enum: ["belum_siap"] },
          lingkungan: { type: "string", enum: ["development", "test", "production"] },
          versi: { type: "string", minLength: 1 },
          uptimeDetik: { type: "integer", minimum: 0 },
          database: { type: "string", enum: ["terputus"] },
        },
        example: contohDataBelumSiap,
      },
      ResponsReady: {
        type: "object",
        required: ["success", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/DataKesiapan" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsReady,
      },
      ResponsReadyGagal: {
        type: "object",
        required: ["success", "code", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [false] },
          code: { type: "string", enum: ["SERVICE_UNAVAILABLE"] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/DataBelumSiap" },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsReadyGagal,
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
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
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
            enum: ["VALIDATION_ERROR", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "TOO_MANY_REQUESTS", "SERVICE_UNAVAILABLE", "INTERNAL"],
          },
          message: { type: "string" },
          details: { type: "array", items: { $ref: "#/components/schemas/DetailError" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohErrorValidasi,
      },
    },
    responses: {
      BadRequest: responsJson("Masukan tidak valid.", { $ref: "#/components/schemas/ResponsError" }, contohErrorValidasi),
      Unauthorized: responsJson("Autentikasi gagal.", { $ref: "#/components/schemas/ResponsError" }, contohErrorUnauthorized),
      Forbidden: responsJson("Akses ditolak.", { $ref: "#/components/schemas/ResponsError" }, contohErrorForbidden),
      NotFound: responsJson("Tidak ditemukan.", { $ref: "#/components/schemas/ResponsError" }, contohErrorNotFound),
      Conflict: responsJson("Konflik data unik.", { $ref: "#/components/schemas/ResponsError" }, contohErrorConflict),
      PayloadTooLarge: responsJson("Payload > 10 KB.", { $ref: "#/components/schemas/ResponsError" }, contohErrorPayloadBesar),
      TooManyRequests: responsJson("Rate limit terlampaui.", { $ref: "#/components/schemas/ResponsError" }, contohErrorRateLimit),
      ServiceUnavailable: responsJson("Layanan belum siap.", { $ref: "#/components/schemas/ResponsReadyGagal" }, contohResponsReadyGagal),
      InternalError: responsJson("Kesalahan internal server.", { $ref: "#/components/schemas/ResponsError" }, contohErrorInternal),
    },
  },
};
