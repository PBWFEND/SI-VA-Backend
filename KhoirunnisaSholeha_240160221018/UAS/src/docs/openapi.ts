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
  content?: Record<string, { schema: Skema; example?: unknown }>;
}

export interface OperasiDokumen {
  tags: string[];
  summary: string;
  description?: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: Record<string, { schema: Skema; example?: unknown }>;
  };
  responses: Record<string, ResponsDokumen>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
    contact?: { name: string };
  };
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
    description: "UUID unik untuk korelasi request dan log server",
    schema: { type: "string", format: "uuid" } as Skema,
  },
};

const responsJson = (description: string, schema: Skema, example?: unknown): ResponsDokumen => ({
  description,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema,
      ...(example !== undefined ? { example } : {}),
    },
  },
});

const contohPengguna = {
  id: 1,
  nama: "Khoirunnisa Sholeha",
  email: "khoirunnisa@organisasi.test",
  nim: "240160221018",
  role: "anggota",
  createdAt: "2026-12-20T02:00:00.000Z",
  updatedAt: "2026-12-20T02:00:00.000Z",
};

const contohAnggota = {
  id_anggota: "AGT001",
  nim: "240160221018",
  nama: "Khoirunnisa Sholeha",
  jabatan: "Sekretaris",
  createdAt: "2026-12-20T02:00:00.000Z",
  updatedAt: "2026-12-20T02:00:00.000Z",
};

const contohAbsensi = {
  id_absensi: "ABS001",
  id_anggota: "AGT001",
  kegiatan: "Rapat Pembahasan LDKM",
  tanggal: "2026-12-20",
  status: "Hadir",
  keterangan: "Tepat waktu",
  dicatatOlehId: 2,
  createdAt: "2026-12-20T02:00:00.000Z",
  updatedAt: "2026-12-20T02:00:00.000Z",
};

const contohError = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Data tidak valid",
  details: ["nama minimal 2 karakter"],
  requestId: "550e8400-e29b-41d4-a716-446655440000",
};

const err400 = responsJson(
  "Masukan tidak valid",
  { $ref: "#/components/schemas/ResponsError" },
  contohError,
);
const err401 = responsJson(
  "Token autentikasi tidak ditemukan, rusak, atau kedaluwarsa",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "UNAUTHORIZED",
    message: "Token autentikasi tidak ditemukan",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);
const err403 = responsJson(
  "Role pengguna tidak memiliki hak akses",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "FORBIDDEN",
    message: "Anda tidak memiliki izin untuk mengakses endpoint ini",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);
const err404 = responsJson(
  "Resource tidak ditemukan",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "NOT_FOUND",
    message: "Resource tidak ditemukan",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);
const err409 = responsJson(
  "Konflik data unik atau relasi",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "CONFLICT",
    message: "Data dengan nilai unik tersebut sudah terdaftar",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);
const err413 = responsJson(
  "Ukuran body JSON melebihi batas maksimum 100kb",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "VALIDATION_ERROR",
    message: "Ukuran body JSON melebihi batas maksimum 100kb",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);
const err429 = responsJson(
  "Terlalu banyak permintaan (rate limit)",
  { $ref: "#/components/schemas/ResponsError" },
  {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Terlalu banyak permintaan, coba lagi nanti",
    requestId: "550e8400-e29b-41d4-a716-446655440000",
  },
);

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "REST API Sistem Informasi Absensi Organisasi",
    version: "1.0.0",
    description:
      "Dokumentasi kontrak OpenAPI 3.1 untuk backend Sistem Informasi Absensi Organisasi (Final Project UAS - SI-VA). Mendukung autentikasi JWT, RBAC (admin, pengurus, anggota), CRUD anggota, CRUD absensi, rekap kehadiran, validasi ketat, error handling terpusat, dan health/readiness check.",
    contact: { name: "Khoirunnisa Sholeha (240160221018)" },
  },
  servers: [
    { url: "http://127.0.0.1:3016", description: "Server lokal default (UAS)" },
    { url: "http://localhost:3016", description: "Server lokal alternatif" },
  ],
  tags: [
    { name: "Kesehatan", description: "Liveness, readiness, dan status API" },
    { name: "Autentikasi", description: "Register, login, dan profil akun aktif" },
    { name: "Pengguna", description: "Manajemen akun dan role (khusus admin)" },
    { name: "Anggota", description: "Pengelolaan data anggota organisasi" },
    { name: "Absensi", description: "Pencatatan dan rekap kehadiran kegiatan organisasi" },
    { name: "Dokumentasi", description: "Spesifikasi OpenAPI JSON dan penampil HTML" },
  ],
  paths: {
    "/": {
      get: {
        tags: ["Kesehatan"],
        summary: "Informasi dasar API",
        operationId: "getRoot",
        responses: {
          "200": responsJson("Informasi server", {
            type: "object",
            required: ["success", "project", "version", "message", "requestId"],
            properties: {
              success: { type: "boolean" },
              project: { type: "string" },
              version: { type: "string" },
              message: { type: "string" },
              requestId: { type: "string" },
            },
          }),
          "429": err429,
        },
      },
    },
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Pemeriksaan liveness proses server",
        operationId: "getHealth",
        responses: {
          "200": responsJson(
            "Server hidup",
            { $ref: "#/components/schemas/ResponsHealth" },
            {
              success: true,
              message: "Server berjalan",
              data: { status: "up", version: "1.0.0", uptimeSeconds: 12 },
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            },
          ),
          "429": err429,
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Pemeriksaan readiness (konfigurasi dan koneksi database)",
        operationId: "getReady",
        responses: {
          "200": responsJson("Server siap menerima trafik", {
            type: "object",
            required: ["success", "message", "data", "requestId"],
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: { type: "object" },
              requestId: { type: "string" },
            },
          }),
          "429": err429,
          "503": responsJson("Database belum siap", { $ref: "#/components/schemas/ResponsError" }),
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Pemeriksaan kesehatan API dan database (kompatibel UTS)",
        operationId: "getApiHealth",
        responses: {
          "200": responsJson("API dan database terhubung", {
            type: "object",
            required: ["success", "message", "requestId"],
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              requestId: { type: "string" },
            },
          }),
          "429": err429,
          "503": responsJson("Koneksi database gagal", {
            $ref: "#/components/schemas/ResponsError",
          }),
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Registrasi akun pengguna baru (role dipaksa anggota)",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
              example: {
                nama: "Khoirunnisa Sholeha",
                email: "khoirunnisa@organisasi.test",
                nim: "240160221018",
                password: "password-kuat-123",
              },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Akun berhasil dibuat tanpa mengembalikan password/hash",
            { $ref: "#/components/schemas/ResponsPengguna" },
            {
              success: true,
              message: "Registrasi akun berhasil",
              data: contohPengguna,
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            },
          ),
          "400": err400,
          "409": err409,
          "413": err413,
          "429": err429,
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Login pengguna dan penerbitan JWT access token",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
              example: {
                email: "khoirunnisa@organisasi.test",
                password: "password-kuat-123",
              },
            },
          },
        },
        responses: {
          "200": responsJson("Login berhasil dan token JWT diterbitkan", {
            $ref: "#/components/schemas/ResponsLogin",
          }),
          "400": err400,
          "401": err401,
          "413": err413,
          "429": err429,
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Autentikasi"],
        summary: "Menampilkan profil pengguna yang sedang login",
        operationId: "getProfilSaya",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": responsJson(
            "Profil pengguna",
            { $ref: "#/components/schemas/ResponsPengguna" },
            {
              success: true,
              message: "Profil pengguna berhasil ditampilkan",
              data: contohPengguna,
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            },
          ),
          "401": err401,
          "404": err404,
          "429": err429,
        },
      },
    },
    "/pengguna": {
      get: {
        tags: ["Pengguna"],
        summary: "Menampilkan seluruh akun pengguna (khusus admin)",
        operationId: "listPengguna",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": responsJson("Daftar pengguna", {
            $ref: "#/components/schemas/ResponsDaftarPengguna",
          }),
          "401": err401,
          "403": err403,
          "429": err429,
        },
      },
    },
    "/pengguna/{id}/role": {
      patch: {
        tags: ["Pengguna"],
        summary: "Mengubah role pengguna (khusus admin)",
        operationId: "updateRolePengguna",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID numerik akun pengguna",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: {
                  role: { type: "string", enum: ["admin", "pengurus", "anggota"] },
                },
              },
              example: { role: "pengurus" },
            },
          },
        },
        responses: {
          "200": responsJson("Role berhasil diperbarui", {
            $ref: "#/components/schemas/ResponsPengguna",
          }),
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "413": err413,
          "429": err429,
        },
      },
    },
    "/anggota": {
      get: {
        tags: ["Anggota"],
        summary: "Menampilkan daftar anggota dengan filter dan paginasi",
        operationId: "listAnggota",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            description: "Kata kunci nama, NIM, atau id_anggota",
            schema: { type: "string", maxLength: 100 },
          },
          {
            name: "jabatan",
            in: "query",
            required: false,
            description: "Filter berdasarkan jabatan",
            schema: { type: "string", maxLength: 60 },
          },
          {
            name: "page",
            in: "query",
            required: false,
            description: "Nomor halaman (mulai 1)",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
          {
            name: "limit",
            in: "query",
            required: false,
            description: "Jumlah data per halaman (1–100)",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "20",
          },
        ],
        responses: {
          "200": responsJson("Daftar anggota", {
            $ref: "#/components/schemas/ResponsDaftarAnggota",
          }),
          "400": err400,
          "401": err401,
          "429": err429,
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Menambahkan anggota baru (admin/pengurus)",
        operationId: "createAnggota",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaBaru" },
              example: {
                id_anggota: "AGT001",
                nama: "Khoirunnisa Sholeha",
                nim: "240160221018",
                jabatan: "Sekretaris",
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
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            },
          ),
          "400": err400,
          "401": err401,
          "403": err403,
          "409": err409,
          "413": err413,
          "429": err429,
        },
      },
    },
    "/anggota/{id}": {
      get: {
        tags: ["Anggota"],
        summary: "Menampilkan detail anggota beserta riwayat absensinya",
        operationId: "getAnggotaById",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik anggota (contoh: AGT001)",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
            example: "AGT001",
          },
        ],
        responses: {
          "200": responsJson("Detail anggota", { $ref: "#/components/schemas/ResponsAnggota" }),
          "400": err400,
          "401": err401,
          "404": err404,
          "429": err429,
        },
      },
      patch: {
        tags: ["Anggota"],
        summary: "Memperbarui data anggota secara parsial (admin/pengurus)",
        operationId: "updateAnggota",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik anggota",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaUpdate" },
              example: { jabatan: "Wakil Ketua" },
            },
          },
        },
        responses: {
          "200": responsJson("Data anggota diperbarui", {
            $ref: "#/components/schemas/ResponsAnggota",
          }),
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "409": err409,
          "413": err413,
          "429": err429,
        },
      },
      delete: {
        tags: ["Anggota"],
        summary: "Menghapus anggota tanpa relasi absensi (khusus admin)",
        operationId: "deleteAnggota",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik anggota",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        responses: {
          "204": { description: "Anggota berhasil dihapus (tanpa body)" },
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "409": err409,
          "429": err429,
        },
      },
    },
    "/absensi": {
      get: {
        tags: ["Absensi"],
        summary: "Menampilkan daftar absensi dengan filter dan paginasi",
        operationId: "listAbsensi",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            description: "Filter status kehadiran (Hadir, Izin, Sakit)",
            schema: { type: "string", enum: ["Hadir", "Izin", "Sakit"] },
          },
          {
            name: "kegiatan",
            in: "query",
            required: false,
            description: "Pencarian substring nama kegiatan",
            schema: { type: "string", maxLength: 120 },
          },
          {
            name: "id_anggota",
            in: "query",
            required: false,
            description: "Filter berdasarkan ID anggota",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
          {
            name: "tanggal",
            in: "query",
            required: false,
            description: "Filter tanggal kegiatan (YYYY-MM-DD)",
            schema: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          },
          {
            name: "page",
            in: "query",
            required: false,
            description: "Nomor halaman (mulai 1)",
            schema: { type: "string", pattern: "^\\d+$" },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            description: "Jumlah data per halaman (1–100)",
            schema: { type: "string", pattern: "^\\d+$" },
          },
        ],
        responses: {
          "200": responsJson("Daftar absensi", {
            $ref: "#/components/schemas/ResponsDaftarAbsensi",
          }),
          "400": err400,
          "401": err401,
          "429": err429,
        },
      },
      post: {
        tags: ["Absensi"],
        summary: "Mencatat data absensi baru (admin/pengurus)",
        operationId: "createAbsensi",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AbsensiBaru" },
              example: {
                id_absensi: "ABS001",
                id_anggota: "AGT001",
                kegiatan: "Rapat Pembahasan LDKM",
                tanggal: "2026-12-20",
                status: "Hadir",
                keterangan: "Tepat waktu",
              },
            },
          },
        },
        responses: {
          "201": responsJson(
            "Absensi berhasil dicatat",
            { $ref: "#/components/schemas/ResponsAbsensi" },
            {
              success: true,
              message: "Data absensi berhasil ditambahkan",
              data: contohAbsensi,
              requestId: "550e8400-e29b-41d4-a716-446655440000",
            },
          ),
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "409": err409,
          "413": err413,
          "429": err429,
        },
      },
    },
    "/absensi/rekap": {
      get: {
        tags: ["Absensi"],
        summary: "Statistik rekap kehadiran keseluruhan atau per anggota",
        operationId: "getRekapAbsensi",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id_anggota",
            in: "query",
            required: false,
            description: "Opsional: ID anggota untuk rekap individual",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        responses: {
          "200": responsJson("Rekap kehadiran", { $ref: "#/components/schemas/ResponsRekap" }),
          "400": err400,
          "401": err401,
          "404": err404,
          "429": err429,
        },
      },
    },
    "/absensi/{id}": {
      get: {
        tags: ["Absensi"],
        summary: "Menampilkan detail absensi berdasarkan ID",
        operationId: "getAbsensiById",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik absensi (contoh: ABS001)",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        responses: {
          "200": responsJson("Detail absensi", { $ref: "#/components/schemas/ResponsAbsensi" }),
          "400": err400,
          "401": err401,
          "404": err404,
          "429": err429,
        },
      },
      patch: {
        tags: ["Absensi"],
        summary: "Memperbarui data absensi secara parsial (admin/pengurus)",
        operationId: "updateAbsensi",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik absensi",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AbsensiUpdate" },
              example: { status: "Izin", keterangan: "Ada jadwal kuliah pengganti" },
            },
          },
        },
        responses: {
          "200": responsJson("Data absensi diperbarui", {
            $ref: "#/components/schemas/ResponsAbsensi",
          }),
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "413": err413,
          "429": err429,
        },
      },
      delete: {
        tags: ["Absensi"],
        summary: "Menghapus data absensi (khusus admin)",
        operationId: "deleteAbsensi",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID unik absensi",
            schema: { type: "string", pattern: "^[A-Za-z0-9_-]{3,30}$" },
          },
        ],
        responses: {
          "204": { description: "Data absensi berhasil dihapus (tanpa body)" },
          "400": err400,
          "401": err401,
          "403": err403,
          "404": err404,
          "429": err429,
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Spesifikasi OpenAPI 3.1.0 dalam format JSON",
        operationId: "getOpenApiJson",
        responses: {
          "200": { description: "Dokumen OpenAPI JSON" },
          "429": err429,
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Halaman penampil dokumentasi API interaktif (offline-safe)",
        operationId: "getDocsHtml",
        responses: {
          "200": { description: "Halaman HTML dokumentasi API" },
          "429": err429,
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
        description: "Access token JWT yang diperoleh dari POST /auth/login",
      },
    },
    schemas: {
      PenggunaPublik: {
        type: "object",
        required: ["id", "nama", "email", "role"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email" },
          nim: { type: ["string", "null"] },
          role: { type: "string", enum: ["admin", "pengurus", "anggota"] },
          createdAt: { type: "string" },
          updatedAt: { type: "string" },
        },
        example: contohPengguna,
      },
      RegisterRequest: {
        type: "object",
        required: ["nama", "email", "password"],
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email", maxLength: 150 },
          nim: { type: "string", pattern: "^\\d{8,20}$" },
          password: { type: "string", minLength: 8, maxLength: 128 },
        },
        example: {
          nama: "Khoirunnisa Sholeha",
          email: "khoirunnisa@organisasi.test",
          nim: "240160221018",
          password: "password-kuat-123",
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1, maxLength: 128 },
        },
        example: {
          email: "khoirunnisa@organisasi.test",
          password: "password-kuat-123",
        },
      },
      Anggota: {
        type: "object",
        required: ["id_anggota", "nim", "nama", "jabatan"],
        properties: {
          id_anggota: { type: "string", minLength: 3, maxLength: 30 },
          nim: { type: "string", pattern: "^\\d{8,20}$" },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          jabatan: { type: "string", minLength: 2, maxLength: 60 },
        },
        example: contohAnggota,
      },
      AnggotaBaru: {
        type: "object",
        required: ["id_anggota", "nim", "nama", "jabatan"],
        properties: {
          id_anggota: { type: "string", minLength: 3, maxLength: 30 },
          nim: { type: "string", pattern: "^\\d{8,20}$" },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          jabatan: { type: "string", minLength: 2, maxLength: 60 },
        },
        example: {
          id_anggota: "AGT001",
          nim: "240160221018",
          nama: "Khoirunnisa Sholeha",
          jabatan: "Sekretaris",
        },
      },
      AnggotaUpdate: {
        type: "object",
        properties: {
          nim: { type: "string", pattern: "^\\d{8,20}$" },
          nama: { type: "string", minLength: 2, maxLength: 100 },
          jabatan: { type: "string", minLength: 2, maxLength: 60 },
        },
        example: { jabatan: "Wakil Ketua" },
      },
      Absensi: {
        type: "object",
        required: ["id_absensi", "id_anggota", "kegiatan", "tanggal", "status"],
        properties: {
          id_absensi: { type: "string", minLength: 3, maxLength: 30 },
          id_anggota: { type: "string", minLength: 3, maxLength: 30 },
          kegiatan: { type: "string", minLength: 3, maxLength: 120 },
          tanggal: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          status: { type: "string", enum: ["Hadir", "Izin", "Sakit"] },
          keterangan: { type: ["string", "null"], maxLength: 250 },
        },
        example: contohAbsensi,
      },
      AbsensiBaru: {
        type: "object",
        required: ["id_absensi", "id_anggota", "kegiatan", "tanggal", "status"],
        properties: {
          id_absensi: { type: "string", minLength: 3, maxLength: 30 },
          id_anggota: { type: "string", minLength: 3, maxLength: 30 },
          kegiatan: { type: "string", minLength: 3, maxLength: 120 },
          tanggal: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          status: { type: "string", enum: ["Hadir", "Izin", "Sakit"] },
          keterangan: { type: "string", maxLength: 250 },
        },
        example: {
          id_absensi: "ABS001",
          id_anggota: "AGT001",
          kegiatan: "Rapat Pembahasan LDKM",
          tanggal: "2026-12-20",
          status: "Hadir",
          keterangan: "Tepat waktu",
        },
      },
      AbsensiUpdate: {
        type: "object",
        properties: {
          id_anggota: { type: "string", minLength: 3, maxLength: 30 },
          kegiatan: { type: "string", minLength: 3, maxLength: 120 },
          tanggal: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          status: { type: "string", enum: ["Hadir", "Izin", "Sakit"] },
          keterangan: { type: ["string", "null"], maxLength: 250 },
        },
        example: { status: "Izin" },
      },
      MetaPagination: {
        type: "object",
        required: ["page", "limit", "total", "totalPages"],
        properties: {
          page: { type: "integer", minimum: 1 },
          limit: { type: "integer", minimum: 1, maximum: 100 },
          total: { type: "integer", minimum: 0 },
          totalPages: { type: "integer", minimum: 0 },
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            required: ["status", "version", "uptimeSeconds"],
            properties: {
              status: { type: "string" },
              version: { type: "string" },
              uptimeSeconds: { type: "integer", minimum: 0 },
            },
          },
          requestId: { type: "string" },
        },
      },
      ResponsPengguna: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/PenggunaPublik" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarPengguna: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/PenggunaPublik" } },
          requestId: { type: "string" },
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
              token: { type: "string" },
              user: { $ref: "#/components/schemas/PenggunaPublik" },
            },
          },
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
        required: ["success", "message", "data", "meta", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Anggota" } },
          meta: { $ref: "#/components/schemas/MetaPagination" },
          requestId: { type: "string" },
        },
      },
      ResponsAbsensi: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Absensi" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarAbsensi: {
        type: "object",
        required: ["success", "message", "data", "meta", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Absensi" } },
          meta: { $ref: "#/components/schemas/MetaPagination" },
          requestId: { type: "string" },
        },
      },
      ResponsRekap: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            required: ["total", "hadir", "izin", "sakit", "persentaseHadir"],
            properties: {
              id_anggota: { type: "string" },
              total: { type: "integer", minimum: 0 },
              hadir: { type: "integer", minimum: 0 },
              izin: { type: "integer", minimum: 0 },
              sakit: { type: "integer", minimum: 0 },
              persentaseHadir: { type: "number", minimum: 0, maximum: 100 },
            },
          },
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
              "TOO_MANY_REQUESTS",
              "INTERNAL",
            ],
          },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string" },
        },
        example: contohError,
      },
    },
    responses: {
      ErrorValidasi: err400,
      ErrorUnauthorized: err401,
      ErrorForbidden: err403,
      ErrorNotFound: err404,
      ErrorConflict: err409,
      ErrorPayloadTooLarge: err413,
      ErrorTooManyRequests: err429,
    },
  },
};
