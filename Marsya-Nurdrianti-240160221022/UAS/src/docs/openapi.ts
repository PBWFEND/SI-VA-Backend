export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Sistem Informasi Absensi Mahasiswa API (UAS SI-VA)",
    version: "1.0.0",
    description:
      "REST API Final Project UAS Marsya Nurdrianti (240160221022). Menggunakan Express 5, TypeScript, Prisma 7, SQLite, JWT HS256, RBAC (ADMIN, DOSEN, MAHASISWA), dan konsep Sesi Absensi.",
    contact: {
      name: "Marsya Nurdrianti (240160221022)",
    },
  },
  servers: [
    { url: "http://localhost:3000", description: "Server lokal" },
  ],
  tags: [
    { name: "Health", description: "Liveness & readiness probe" },
    { name: "Auth", description: "Registrasi, login JWT, dan profil pengguna" },
    { name: "Users", description: "Manajemen pengguna dan daftar mahasiswa" },
    { name: "Sesi", description: "Pengelolaan sesi absensi" },
    { name: "Absensi", description: "Pencatatan dan pengelolaan kehadiran mahasiswa" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Role: {
        type: "string",
        enum: ["ADMIN", "DOSEN", "MAHASISWA"],
      },
      StatusSesi: {
        type: "string",
        enum: ["DRAFT", "OPEN", "CLOSED"],
      },
      StatusAbsensi: {
        type: "string",
        enum: ["HADIR", "IZIN", "SAKIT", "ALPA"],
      },
      ErrorResponse: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean", const: false },
          code: {
            type: "string",
            enum: [
              "VALIDATION_ERROR",
              "UNAUTHORIZED",
              "FORBIDDEN",
              "NOT_FOUND",
              "CONFLICT",
              "PAYLOAD_TOO_LARGE",
              "TOO_MANY_REQUESTS",
              "DATABASE_ERROR",
              "INTERNAL_ERROR",
            ],
          },
          message: { type: "string" },
          requestId: { type: "string" },
          details: {},
        },
      },
      UserPublic: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nama: { type: "string" },
          email: { type: "string", format: "email" },
          nim: { type: ["string", "null"] },
          role: { $ref: "#/components/schemas/Role" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      RegisterRequest: {
        type: "object",
        required: ["nama", "email", "nim", "password"],
        additionalProperties: false,
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email" },
          nim: { type: "string", pattern: "^\\d{8,20}$" },
          password: { type: "string", minLength: 8, maxLength: 128 },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        additionalProperties: false,
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
      },
      CreateSesiRequest: {
        type: "object",
        required: ["judul", "tanggal", "waktuMulai", "waktuSelesai"],
        additionalProperties: false,
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 150 },
          deskripsi: { type: ["string", "null"] },
          tanggal: { type: "string", format: "date-time" },
          waktuMulai: { type: "string", format: "date-time" },
          waktuSelesai: { type: "string", format: "date-time" },
          status: { $ref: "#/components/schemas/StatusSesi" },
        },
      },
      UpdateSesiRequest: {
        type: "object",
        additionalProperties: false,
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 150 },
          deskripsi: { type: ["string", "null"] },
          tanggal: { type: "string", format: "date-time" },
          waktuMulai: { type: "string", format: "date-time" },
          waktuSelesai: { type: "string", format: "date-time" },
          status: { $ref: "#/components/schemas/StatusSesi" },
        },
      },
      CreateAbsensiRequest: {
        type: "object",
        required: ["sesiAbsensiId"],
        additionalProperties: false,
        properties: {
          sesiAbsensiId: { type: "integer", minimum: 1 },
          status: { $ref: "#/components/schemas/StatusAbsensi" },
          keterangan: { type: ["string", "null"] },
        },
      },
      UpdateAbsensiRequest: {
        type: "object",
        additionalProperties: false,
        properties: {
          status: { $ref: "#/components/schemas/StatusAbsensi" },
          keterangan: { type: ["string", "null"] },
        },
      },
    },
    responses: {
      Error400: {
        description: "Validasi gagal",
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
      },
      Error401: {
        description: "Token tidak ada / tidak valid / kedaluwarsa",
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
      },
      Error403: {
        description: "Role tidak diizinkan",
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
      },
      Error404: {
        description: "Resource tidak ditemukan",
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
      },
      Error409: {
        description: "Konflik data / duplikasi",
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Liveness probe",
        responses: {
          "200": { description: "Proses HTTP aktif" },
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Health"],
        summary: "Readiness probe (cek koneksi SQLite)",
        responses: {
          "200": { description: "Database siap" },
          "503": { description: "Database tidak tersedia" },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Registrasi akun MAHASISWA",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } },
        },
        responses: {
          "201": { description: "Registrasi berhasil" },
          "400": { $ref: "#/components/responses/Error400" },
          "409": { $ref: "#/components/responses/Error409" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login dan penerbitan JWT HS256",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
        },
        responses: {
          "200": { description: "Login berhasil, mengembalikan JWT token dan profil user" },
          "400": { $ref: "#/components/responses/Error400" },
          "401": { $ref: "#/components/responses/Error401" },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        security: [{ bearerAuth: [] }],
        summary: "Profil pengguna dari JWT",
        responses: {
          "200": { description: "Profil pengguna" },
          "401": { $ref: "#/components/responses/Error401" },
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        summary: "Daftar seluruh pengguna (ADMIN)",
        responses: {
          "200": { description: "Daftar pengguna" },
          "401": { $ref: "#/components/responses/Error401" },
          "403": { $ref: "#/components/responses/Error403" },
        },
      },
    },
    "/api/users/{id}/role": {
      patch: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        summary: "Ubah role pengguna (ADMIN)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Role diperbarui" },
          "400": { $ref: "#/components/responses/Error400" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
    },
    "/api/mahasiswa": {
      get: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        summary: "Daftar mahasiswa (ADMIN, DOSEN)",
        responses: {
          "200": { description: "Daftar mahasiswa" },
          "401": { $ref: "#/components/responses/Error401" },
          "403": { $ref: "#/components/responses/Error403" },
        },
      },
    },
    "/api/sesi": {
      get: {
        tags: ["Sesi"],
        security: [{ bearerAuth: [] }],
        summary: "Daftar sesi absensi (sesuai kewenangan role)",
        responses: {
          "200": { description: "Daftar sesi" },
          "401": { $ref: "#/components/responses/Error401" },
        },
      },
      post: {
        tags: ["Sesi"],
        security: [{ bearerAuth: [] }],
        summary: "Membuat sesi absensi (ADMIN, DOSEN)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateSesiRequest" } } },
        },
        responses: {
          "201": { description: "Sesi dibuat" },
          "400": { $ref: "#/components/responses/Error400" },
          "403": { $ref: "#/components/responses/Error403" },
        },
      },
    },
    "/api/sesi/{id}": {
      get: {
        tags: ["Sesi"],
        security: [{ bearerAuth: [] }],
        summary: "Detail sesi absensi",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Detail sesi" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
      patch: {
        tags: ["Sesi"],
        security: [{ bearerAuth: [] }],
        summary: "Ubah sesi absensi (ADMIN, DOSEN pemilik)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateSesiRequest" } } },
        },
        responses: {
          "200": { description: "Sesi diperbarui" },
          "400": { $ref: "#/components/responses/Error400" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
      delete: {
        tags: ["Sesi"],
        security: [{ bearerAuth: [] }],
        summary: "Hapus sesi absensi (ADMIN)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "204": { description: "Sesi dihapus tanpa body" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
    },
    "/api/absensi/me": {
      get: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Riwayat absensi milik pengguna yang login",
        responses: {
          "200": { description: "Riwayat absensi" },
          "401": { $ref: "#/components/responses/Error401" },
        },
      },
    },
    "/api/absensi": {
      get: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Daftar seluruh absensi (ADMIN semua, DOSEN sesi miliknya)",
        responses: {
          "200": { description: "Daftar absensi" },
          "403": { $ref: "#/components/responses/Error403" },
        },
      },
      post: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Catat absensi sendiri pada sesi OPEN (MAHASISWA)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateAbsensiRequest" } } },
        },
        responses: {
          "201": { description: "Absensi tercatat" },
          "400": { $ref: "#/components/responses/Error400" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
          "409": { $ref: "#/components/responses/Error409" },
        },
      },
    },
    "/api/absensi/{id}": {
      get: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Detail absensi",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Detail absensi" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
      patch: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Ubah status/keterangan absensi (ADMIN, DOSEN pemilik sesi)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateAbsensiRequest" } } },
        },
        responses: {
          "200": { description: "Absensi diperbarui" },
          "400": { $ref: "#/components/responses/Error400" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
      delete: {
        tags: ["Absensi"],
        security: [{ bearerAuth: [] }],
        summary: "Hapus absensi (ADMIN)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "204": { description: "Absensi dihapus tanpa body" },
          "403": { $ref: "#/components/responses/Error403" },
          "404": { $ref: "#/components/responses/Error404" },
        },
      },
    },
  },
} as const;
