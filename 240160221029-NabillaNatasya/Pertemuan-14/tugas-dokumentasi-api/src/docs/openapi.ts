/**
 * Pertemuan 14 — Spesifikasi OpenAPI 3.1.0 resmi REST API Sistem Informasi Absensi.
 */

import type { DokumenOpenAPI } from "./skema.ts";

const ref = (nama: string) => ({ $ref: `#/components/schemas/${nama}` });
const resRef = (nama: string) => ({ $ref: `#/components/responses/${nama}` });

const headerRequestId = {
  "X-Request-Id": {
    description: "UUID korelasi request untuk pelacakan log server",
    schema: { type: "string", minLength: 1 },
  },
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Sistem Informasi Absensi Organisasi/Mahasiswa",
    version: "1.0.0",
    description:
      "Dokumentasi resmi OpenAPI 3.1.0 untuk layanan Auth, RBAC Protected, dan CRUD Absensi (Nabilla Natasya Putri - 240160221029 / Kelompok 1).",
  },
  servers: [
    {
      url: "http://localhost:3014",
      description: "Server lokal Pertemuan 14",
    },
  ],
  tags: [
    { name: "Umum", description: "Health check dan informasi API" },
    { name: "Auth", description: "Registrasi akun baru dan login JWT" },
    { name: "Protected", description: "Endpoint terautentikasi dan berbasis role (RBAC)" },
    { name: "Absensi", description: "Pengelolaan data absensi organisasi/mahasiswa" },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Masukkan token JWT dari endpoint POST /auth/login",
      },
    },
    headers: headerRequestId,
    schemas: {
      StatusAbsensi: {
        type: "string",
        enum: ["Hadir", "Izin", "Sakit", "Alpa"],
        example: "Hadir",
      },
      StatusAbsensiInput: {
        type: "string",
        description:
          "Status absensi input bersifat case-insensitive (misal: Hadir, hadir, IZIN) dan dinormalisasi oleh server menjadi Hadir, Izin, Sakit, atau Alpa.",
        pattern: "^([Hh][Aa][Dd][Ii][Rr]|[Ii][Zz][Ii][Nn]|[Ss][Aa][Kk][Ii][Tt]|[Aa][Ll][Pp][Aa])$",
        example: "hadir",
      },
      Absensi: {
        type: "object",
        additionalProperties: false,
        required: ["id", "nim", "nama", "tanggal", "status", "createdAt", "updatedAt"],
        properties: {
          id: { type: "integer", minimum: 1, example: 1 },
          nim: { type: "string", pattern: "^\\d{8,15}$", example: "240160221029" },
          nama: { type: "string", minLength: 2, maxLength: 100, example: "Nabilla Natasya Putri" },
          tanggal: { type: "string", format: "date-time", example: "2026-12-04T00:00:00.000Z" },
          status: ref("StatusAbsensi"),
          keterangan: { type: ["string", "null"], maxLength: 255, example: "Hadir tepat waktu" },
          createdAt: { type: "string", format: "date-time", example: "2026-12-04T08:00:00.000Z" },
          updatedAt: { type: "string", format: "date-time", example: "2026-12-04T08:00:00.000Z" },
        },
        example: {
          id: 1,
          nim: "240160221029",
          nama: "Nabilla Natasya Putri",
          tanggal: "2026-12-04T00:00:00.000Z",
          status: "Hadir",
          keterangan: "Hadir tepat waktu",
          createdAt: "2026-12-04T08:00:00.000Z",
          updatedAt: "2026-12-04T08:00:00.000Z",
        },
      },
      AbsensiBaru: {
        type: "object",
        additionalProperties: false,
        required: ["nim", "nama", "tanggal", "status"],
        properties: {
          nim: { type: "string", pattern: "^\\d{8,15}$", example: "240160221029" },
          nama: { type: "string", minLength: 2, maxLength: 100, example: "Nabilla Natasya Putri" },
          tanggal: { type: "string", maxLength: 35, example: "2026-12-04" },
          status: ref("StatusAbsensiInput"),
          keterangan: { type: ["string", "null"], maxLength: 255, example: "Hadir rapat koordinasi" },
        },
        example: {
          nim: "240160221029",
          nama: "Nabilla Natasya Putri",
          tanggal: "2026-12-04",
          status: "Hadir",
          keterangan: "Hadir rapat koordinasi",
        },
      },
      AbsensiUpdate: {
        type: "object",
        additionalProperties: false,
        properties: {
          nim: { type: "string", pattern: "^\\d{8,15}$", example: "240160221029" },
          nama: { type: "string", minLength: 2, maxLength: 100, example: "Nabilla Natasya Putri" },
          tanggal: { type: "string", maxLength: 35, example: "2026-12-04" },
          status: ref("StatusAbsensiInput"),
          keterangan: { type: ["string", "null"], maxLength: 255, example: "Diperbarui oleh pengurus" },
        },
        example: {
          status: "Izin",
          keterangan: "Izin kegiatan akademik",
        },
      },
      RegisterInput: {
        type: "object",
        additionalProperties: false,
        required: ["nama", "email", "password"],
        properties: {
          nama: { type: "string", minLength: 2, maxLength: 100, example: "Nabilla Natasya Putri" },
          nim: { type: ["string", "null"], pattern: "^\\d{8,15}$", example: "240160221029" },
          email: { type: "string", format: "email", minLength: 5, maxLength: 120, example: "nabilla@example.com" },
          password: { type: "string", minLength: 8, maxLength: 128, example: "PasswordKuat123" },
        },
        example: {
          nama: "Nabilla Natasya Putri",
          nim: "240160221029",
          email: "nabilla@example.com",
          password: "PasswordKuat123",
        },
      },
      LoginInput: {
        type: "object",
        additionalProperties: false,
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", minLength: 5, maxLength: 120, example: "nabilla@example.com" },
          password: { type: "string", minLength: 8, maxLength: 128, example: "PasswordKuat123" },
        },
        example: {
          email: "nabilla@example.com",
          password: "PasswordKuat123",
        },
      },
      ProfilPublik: {
        type: "object",
        additionalProperties: false,
        required: ["id", "nama", "nim", "email", "role", "createdAt"],
        properties: {
          id: { type: "integer", minimum: 1, example: 1 },
          nama: { type: "string", minLength: 2, maxLength: 100, example: "Nabilla Natasya Putri" },
          nim: { type: ["string", "null"], example: "240160221029" },
          email: { type: "string", format: "email", example: "nabilla@example.com" },
          role: { type: "string", example: "mahasiswa" },
          createdAt: { type: "string", format: "date-time", example: "2026-12-04T08:00:00.000Z" },
        },
        example: {
          id: 1,
          nama: "Nabilla Natasya Putri",
          nim: "240160221029",
          email: "nabilla@example.com",
          role: "mahasiswa",
          createdAt: "2026-12-04T08:00:00.000Z",
        },
      },
      DataLogin: {
        type: "object",
        additionalProperties: false,
        required: ["id", "nama", "nim", "email", "role", "createdAt", "token"],
        properties: {
          id: { type: "integer", minimum: 1, example: 1 },
          nama: { type: "string", example: "Nabilla Natasya Putri" },
          nim: { type: ["string", "null"], example: "240160221029" },
          email: { type: "string", format: "email", example: "nabilla@example.com" },
          role: { type: "string", example: "mahasiswa" },
          createdAt: { type: "string", format: "date-time", example: "2026-12-04T08:00:00.000Z" },
          token: { type: "string", minLength: 10, example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjF9.sig" },
        },
        example: {
          id: 1,
          nama: "Nabilla Natasya Putri",
          nim: "240160221029",
          email: "nabilla@example.com",
          role: "mahasiswa",
          createdAt: "2026-12-04T08:00:00.000Z",
          token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjF9.sig",
        },
      },
      RingkasanStaf: {
        type: "object",
        additionalProperties: false,
        required: ["totalAbsensi", "hadir", "izin", "sakit", "alpa"],
        properties: {
          totalAbsensi: { type: "integer", minimum: 0, example: 10 },
          hadir: { type: "integer", minimum: 0, example: 7 },
          izin: { type: "integer", minimum: 0, example: 1 },
          sakit: { type: "integer", minimum: 0, example: 1 },
          alpa: { type: "integer", minimum: 0, example: 1 },
        },
        example: { totalAbsensi: 10, hadir: 7, izin: 1, sakit: 1, alpa: 1 },
      },
      ResponsSehat: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "API dan database terhubung" },
        },
        example: { success: true, message: "API dan database terhubung" },
      },
      ResponsInfoUtama: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "project", "docsUrl", "openApiUrl", "mahasiswa"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: {
            type: "string",
            example: "REST API Sistem Absensi dengan Dokumentasi OpenAPI 3.1.0 & Integrasi Client berjalan",
          },
          project: {
            type: "string",
            example: "Pertemuan 14 — Dokumentasi API dan Integrasi Client",
          },
          docsUrl: { type: "string", example: "/docs" },
          openApiUrl: { type: "string", example: "/openapi.json" },
          mahasiswa: {
            type: "object",
            additionalProperties: false,
            required: ["nama", "nim", "mataKuliah"],
            properties: {
              nama: { type: "string", example: "Nabilla Natasya Putri" },
              nim: { type: "string", example: "240160221029" },
              mataKuliah: { type: "string", example: "Pemrograman Berbasis Web Back End" },
            },
          },
        },
        example: {
          success: true,
          message: "REST API Sistem Absensi dengan Dokumentasi OpenAPI 3.1.0 & Integrasi Client berjalan",
          project: "Pertemuan 14 — Dokumentasi API dan Integrasi Client",
          docsUrl: "/docs",
          openApiUrl: "/openapi.json",
          mahasiswa: {
            nama: "Nabilla Natasya Putri",
            nim: "240160221029",
            mataKuliah: "Pemrograman Berbasis Web Back End",
          },
        },
      },
      ResponsRegister: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Akun berhasil dibuat" },
          data: ref("ProfilPublik"),
        },
        example: {
          success: true,
          message: "Akun berhasil dibuat",
          data: {
            id: 1,
            nama: "Nabilla Natasya Putri",
            nim: "240160221029",
            email: "nabilla@example.com",
            role: "mahasiswa",
            createdAt: "2026-12-04T08:00:00.000Z",
          },
        },
      },
      ResponsLogin: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Login berhasil" },
          data: ref("DataLogin"),
        },
        example: {
          success: true,
          message: "Login berhasil",
          data: {
            id: 1,
            nama: "Nabilla Natasya Putri",
            nim: "240160221029",
            email: "nabilla@example.com",
            role: "mahasiswa",
            createdAt: "2026-12-04T08:00:00.000Z",
            token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjF9.sig",
          },
        },
      },
      ResponsProfil: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Profil berhasil diambil" },
          data: ref("ProfilPublik"),
        },
        example: {
          success: true,
          message: "Profil berhasil diambil",
          data: {
            id: 1,
            nama: "Nabilla Natasya Putri",
            nim: "240160221029",
            email: "nabilla@example.com",
            role: "mahasiswa",
            createdAt: "2026-12-04T08:00:00.000Z",
          },
        },
      },
      ResponsDaftarPengguna: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "total", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Daftar pengguna berhasil diambil" },
          total: { type: "integer", minimum: 0, example: 1 },
          data: { type: "array", items: ref("ProfilPublik") },
        },
        example: {
          success: true,
          message: "Daftar pengguna berhasil diambil",
          total: 1,
          data: [
            {
              id: 1,
              nama: "Nabilla Natasya Putri",
              nim: "240160221029",
              email: "nabilla@example.com",
              role: "mahasiswa",
              createdAt: "2026-12-04T08:00:00.000Z",
            },
          ],
        },
      },
      ResponsRingkasanStaf: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Ringkasan rekap absensi staf berhasil diambil" },
          data: ref("RingkasanStaf"),
        },
        example: {
          success: true,
          message: "Ringkasan rekap absensi staf berhasil diambil",
          data: { totalAbsensi: 10, hadir: 7, izin: 1, sakit: 1, alpa: 1 },
        },
      },
      ResponsAbsensi: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Detail absensi berhasil diambil" },
          data: ref("Absensi"),
        },
        example: {
          success: true,
          message: "Detail absensi berhasil diambil",
          data: {
            id: 1,
            nim: "240160221029",
            nama: "Nabilla Natasya Putri",
            tanggal: "2026-12-04T00:00:00.000Z",
            status: "Hadir",
            keterangan: "Hadir tepat waktu",
            createdAt: "2026-12-04T08:00:00.000Z",
            updatedAt: "2026-12-04T08:00:00.000Z",
          },
        },
      },
      ResponsDaftarAbsensi: {
        type: "object",
        additionalProperties: false,
        required: ["success", "message", "total", "data"],
        properties: {
          success: { type: "boolean", const: true, example: true },
          message: { type: "string", example: "Daftar absensi berhasil diambil" },
          total: { type: "integer", minimum: 0, example: 1 },
          data: { type: "array", items: ref("Absensi") },
        },
        example: {
          success: true,
          message: "Daftar absensi berhasil diambil",
          total: 1,
          data: [
            {
              id: 1,
              nim: "240160221029",
              nama: "Nabilla Natasya Putri",
              tanggal: "2026-12-04T00:00:00.000Z",
              status: "Hadir",
              keterangan: "Hadir tepat waktu",
              createdAt: "2026-12-04T08:00:00.000Z",
              updatedAt: "2026-12-04T08:00:00.000Z",
            },
          ],
        },
      },
      ResponsError: {
        type: "object",
        additionalProperties: false,
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean", const: false, example: false },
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
            example: "INTERNAL",
          },
          message: { type: "string", example: "Terjadi kesalahan pada server" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", minLength: 1, example: "9f3b1e52-84c3-432b-b4f2-1d640d5c89e1" },
        },
        example: {
          success: false,
          code: "INTERNAL",
          message: "Terjadi kesalahan pada server",
          requestId: "9f3b1e52-84c3-432b-b4f2-1d640d5c89e1",
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Input tidak valid atau gagal validasi",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      Unauthorized: {
        description: "Token JWT tidak ada, tidak valid, atau kredensial salah",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      Forbidden: {
        description: "Role pengguna tidak memiliki hak akses ke resource ini",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      NotFound: {
        description: "Resource yang diminta tidak ditemukan",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      Conflict: {
        description: "Konflik data unik (email atau NIM sudah terdaftar)",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      PayloadTooLarge: {
        description: "Ukuran body JSON melebihi batas maksimal 100kb",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      TooManyRequests: {
        description: "Melebihi batas rate limit permintaan",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
      InternalError: {
        description: "Kesalahan internal server tak terduga",
        headers: headerRequestId,
        content: { "application/json": { schema: ref("ResponsError") } },
      },
    },
  },
  paths: {
    "/": {
      get: {
        tags: ["Umum"],
        summary: "Menampilkan informasi dasar API dan tautan dokumentasi",
        responses: {
          "200": {
            description: "Informasi dasar API berhasil diambil",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsInfoUtama") } },
          },
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Umum"],
        summary: "Mengambil spesifikasi mesin OpenAPI 3.1.0 dalam format JSON",
        responses: {
          "200": {
            description: "Spesifikasi OpenAPI JSON berhasil diambil",
            headers: {
              ...headerRequestId,
              "Cache-Control": { description: "Kebijakan caching (no-store)", schema: { type: "string" } },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["openapi", "info", "paths"],
                  properties: {
                    openapi: { type: "string", example: "3.1.0" },
                    info: { type: "object" },
                    paths: { type: "object" },
                  },
                },
              },
            },
          },
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Umum"],
        summary: "Menampilkan halaman dokumentasi interaktif Swagger UI",
        responses: {
          "200": {
            description: "Halaman HTML Swagger UI berhasil dimuat",
            headers: {
              ...headerRequestId,
              "Cache-Control": { description: "Kebijakan caching (no-store)", schema: { type: "string" } },
            },
            content: {
              "text/html": {
                schema: { type: "string" },
              },
            },
          },
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Umum"],
        summary: "Memeriksa kesiapan API dan koneksi basis data",
        responses: {
          "200": {
            description: "API dan SQLite siap melayani permintaan",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsSehat") } },
          },
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Mendaftarkan akun mahasiswa baru",
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("RegisterInput") } },
        },
        responses: {
          "201": {
            description: "Akun berhasil dibuat",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsRegister") } },
          },
          "400": resRef("BadRequest"),
          "409": resRef("Conflict"),
          "413": resRef("PayloadTooLarge"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login pengguna dan memperoleh token JWT",
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("LoginInput") } },
        },
        responses: {
          "200": {
            description: "Login berhasil dan token dikembalikan",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsLogin") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "413": resRef("PayloadTooLarge"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/protected/me": {
      get: {
        tags: ["Protected"],
        summary: "Mengambil profil pengguna yang sedang login",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Profil pengguna ditemukan",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsProfil") } },
          },
          "401": resRef("Unauthorized"),
          "404": resRef("NotFound"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/protected/staf": {
      get: {
        tags: ["Protected"],
        summary: "Ringkasan rekapitulasi absensi khusus staf/pengurus/admin/dosen",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Ringkasan rekapitulasi berhasil diambil",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsRingkasanStaf") } },
          },
          "401": resRef("Unauthorized"),
          "403": resRef("Forbidden"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/protected/pengguna": {
      get: {
        tags: ["Protected"],
        summary: "Daftar seluruh pengguna khusus admin/dosen",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Daftar pengguna berhasil diambil",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsDaftarPengguna") } },
          },
          "401": resRef("Unauthorized"),
          "403": resRef("Forbidden"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/absensi": {
      get: {
        tags: ["Absensi"],
        summary: "Mengambil daftar data absensi dengan filter opsional",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            description: "Filter status (case-insensitive: Hadir, hadir, IZIN, Sakit, Alpa)",
            schema: ref("StatusAbsensiInput"),
            examples: {
              kapital: { summary: "Format standar", value: "Hadir" },
              hurufKecil: { summary: "Huruf kecil", value: "hadir" },
              hurufBesar: { summary: "Huruf besar", value: "IZIN" },
            },
          },
          {
            name: "nim",
            in: "query",
            required: false,
            description: "Filter NIM mahasiswa",
            schema: { type: "string", minLength: 1, maxLength: 20 },
          },
          {
            name: "tanggal",
            in: "query",
            required: false,
            description: "Filter tanggal (YYYY-MM-DD)",
            schema: { type: "string", maxLength: 35 },
          },
        ],
        responses: {
          "200": {
            description: "Daftar absensi berhasil diambil",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsDaftarAbsensi") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
      post: {
        tags: ["Absensi"],
        summary: "Menambahkan data absensi baru",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("AbsensiBaru") } },
        },
        responses: {
          "201": {
            description: "Data absensi berhasil ditambahkan",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsAbsensi") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "413": resRef("PayloadTooLarge"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
    "/absensi/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID absensi (integer positif)",
          schema: { type: "integer", minimum: 1 },
        },
      ],
      get: {
        tags: ["Absensi"],
        summary: "Mengambil detail satu data absensi berdasarkan ID",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Detail absensi berhasil diambil",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsAbsensi") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "404": resRef("NotFound"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
      patch: {
        tags: ["Absensi"],
        summary: "Memperbarui sebagian data absensi (khusus staf/pengurus/admin/dosen)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("AbsensiUpdate") } },
        },
        responses: {
          "200": {
            description: "Data absensi berhasil diperbarui",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsAbsensi") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "403": resRef("Forbidden"),
          "404": resRef("NotFound"),
          "413": resRef("PayloadTooLarge"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
      put: {
        tags: ["Absensi"],
        summary: "Memperbarui data absensi (khusus staf/pengurus/admin/dosen)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("AbsensiUpdate") } },
        },
        responses: {
          "200": {
            description: "Data absensi berhasil diperbarui",
            headers: headerRequestId,
            content: { "application/json": { schema: ref("ResponsAbsensi") } },
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "403": resRef("Forbidden"),
          "404": resRef("NotFound"),
          "413": resRef("PayloadTooLarge"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
      delete: {
        tags: ["Absensi"],
        summary: "Menghapus data absensi berdasarkan ID (khusus admin/dosen)",
        security: [{ BearerAuth: [] }],
        responses: {
          "204": {
            description: "Data absensi berhasil dihapus tanpa body respons",
            headers: headerRequestId,
          },
          "400": resRef("BadRequest"),
          "401": resRef("Unauthorized"),
          "403": resRef("Forbidden"),
          "404": resRef("NotFound"),
          "429": resRef("TooManyRequests"),
          "500": resRef("InternalError"),
        },
      },
    },
  },
};
