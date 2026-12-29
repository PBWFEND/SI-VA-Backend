/**
 * Pertemuan 14 (Tugas Individu) — Dokumen OpenAPI 3.1.0 Sistem Informasi Absensi Mahasiswa.
 * Sumber tunggal untuk GET /openapi.json, GET /docs, client.ts, dan test kontrak.
 */

import type { Skema } from "./skema.ts";

export type ParameterDokumen = {
  name: string;
  in: "path" | "query" | "header";
  required?: boolean;
  description: string;
  schema: Skema;
  example?: unknown;
};

export type MediaTipe = {
  schema: Skema;
  example?: unknown;
};

export type ResponsDokumen = {
  description: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: Record<string, MediaTipe>;
};

export type OperasiDokumen = {
  tags: string[];
  summary: string;
  description: string;
  operationId: string;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    description: string;
    content: Record<string, MediaTipe>;
  };
  responses: Record<string, ResponsDokumen>;
};

export type DokumenOpenAPI = {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    securitySchemes?: Record<string, Record<string, string>>;
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
};

const headerRequestId = {
  "X-Request-Id": {
    description: "UUID v4 pengenal unik request dari middleware requestLogger.",
    schema: { type: "string" as const, format: "uuid" },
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

const contohAnggota = {
  id: 1,
  nim: "240160221008",
  nama: "Della Kartika",
  prodi: "Sistem Informasi",
};

const contohAbsensi = {
  id: 1,
  anggotaId: 1,
  tanggal: "2026-12-14T00:00:00.000Z",
  waktuMasuk: "08:00",
  status: "Hadir",
  keterangan: "Hadir tepat waktu pada praktikum pagi",
  anggota: contohAnggota,
};

const contohAbsensiBaru = {
  anggotaId: 1,
  tanggal: "2026-12-17T00:00:00.000Z",
  waktuMasuk: "08:05",
  status: "Hadir",
  keterangan: "Hadir sesi praktikum OpenAPI",
};

const contohErrorValidasi = {
  success: false,
  message: "Input absensi tidak valid",
  code: "VALIDATION_ERROR",
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
  details: {
    field: "status",
    reason: "status harus salah satu dari: Hadir, Izin, Sakit, Alpa",
  },
};

const contohErrorNotFound = {
  success: false,
  message: "Data absensi tidak ditemukan",
  code: "NOT_FOUND",
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
  details: { id: 9999 },
};

const skema: Record<string, Skema> = {
  Anggota: {
    type: "object",
    required: ["id", "nim", "nama", "prodi"],
    properties: {
      id: { type: "integer", minimum: 1 },
      nim: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      prodi: { type: "string", minLength: 1 },
    },
    example: contohAnggota,
  },
  Absensi: {
    type: "object",
    required: ["id", "anggotaId", "tanggal", "status"],
    properties: {
      id: { type: "integer", minimum: 1 },
      anggotaId: { type: "integer", minimum: 1 },
      tanggal: { type: "string", format: "date-time" },
      waktuMasuk: { type: ["string", "null"] },
      status: { type: "string", enum: ["Hadir", "Izin", "Sakit", "Alpa"] },
      keterangan: { type: ["string", "null"], maxLength: 100 },
      anggota: { $ref: "#/components/schemas/Anggota" },
    },
    example: contohAbsensi,
  },
  AbsensiBaru: {
    type: "object",
    required: ["anggotaId", "tanggal", "status"],
    properties: {
      anggotaId: {
        type: "integer",
        minimum: 1,
        description: "ID anggota yang sudah terdaftar pada tabel anggota.",
      },
      tanggal: {
        type: "string",
        format: "date-time",
        description: "Tanggal absensi berformat ISO 8601 atau tanggal valid.",
      },
      waktuMasuk: {
        type: ["string", "null"],
        description: "Opsional; jam kehadiran misal 08:00.",
      },
      status: {
        type: "string",
        enum: ["Hadir", "Izin", "Sakit", "Alpa"],
        description: "Status kehadiran mahasiswa.",
      },
      keterangan: {
        type: ["string", "null"],
        maxLength: 100,
        description: "Opsional; catatan kehadiran maksimal 100 karakter.",
      },
    },
    example: contohAbsensiBaru,
  },
  AbsensiPerubahan: {
    type: "object",
    description: "Minimal satu field wajib dikirim saat memperbarui absensi.",
    properties: {
      anggotaId: { type: "integer", minimum: 1 },
      tanggal: { type: "string", format: "date-time" },
      waktuMasuk: { type: ["string", "null"] },
      status: { type: "string", enum: ["Hadir", "Izin", "Sakit", "Alpa"] },
      keterangan: { type: ["string", "null"], maxLength: 100 },
    },
    example: {
      status: "Izin",
      keterangan: "Izin menghadiri seminar akademik",
    },
  },
  ResponsSehat: {
    type: "object",
    required: ["success", "message", "data"],
    properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: {
        type: "object",
        required: ["status", "environment", "version", "uptimeDetik", "timestamp"],
        properties: {
          status: { type: "string" },
          environment: { type: "string", enum: ["development", "production", "test"] },
          version: { type: "string" },
          uptimeDetik: { type: "integer", minimum: 0 },
          requestId: { type: "string", format: "uuid" },
          timestamp: { type: "string", format: "date-time" },
        },
      },
    },
    example: {
      success: true,
      message: "Server beroperasi normal",
      data: {
        status: "ok",
        environment: "development",
        version: "1.0.0",
        uptimeDetik: 12,
        requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
        timestamp: "2026-12-17T05:00:00.000Z",
      },
    },
  },
  ResponsSiap: {
    type: "object",
    required: ["success", "message", "data"],
    properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: {
        type: "object",
        required: ["status", "uptimeDetik", "versi", "lingkungan", "pemeriksaan"],
        properties: {
          status: { type: "string", enum: ["siap", "belum"] },
          uptimeDetik: { type: "integer", minimum: 0 },
          versi: { type: "string" },
          lingkungan: { type: "string", enum: ["development", "production", "test"] },
          pemeriksaan: {
            type: "object",
            required: ["konfigurasi", "database"],
            properties: {
              konfigurasi: { type: "boolean" },
              database: { type: "boolean" },
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
    },
    example: {
      success: true,
      message: "Instance siap menerima trafik",
      data: {
        status: "siap",
        uptimeDetik: 12,
        versi: "1.0.0",
        lingkungan: "production",
        pemeriksaan: {
          konfigurasi: true,
          database: true,
        },
        requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
      },
    },
  },
  ResponsDaftarAbsensi: {
    type: "object",
    required: ["success", "message", "data"],
    properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: {
        type: "array",
        items: { $ref: "#/components/schemas/Absensi" },
      },
    },
    example: {
      success: true,
      message: "Daftar absensi berhasil diambil",
      data: [contohAbsensi],
    },
  },
  ResponsAbsensi: {
    type: "object",
    required: ["success", "message", "data"],
    properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: { $ref: "#/components/schemas/Absensi" },
    },
    example: {
      success: true,
      message: "Detail absensi berhasil diambil",
      data: contohAbsensi,
    },
  },
  ResponsError: {
    type: "object",
    required: ["success", "message", "code"],
    properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      code: {
        type: "string",
        enum: [
          "VALIDATION_ERROR",
          "UNAUTHORIZED",
          "NOT_FOUND",
          "CONFLICT",
          "FORBIDDEN",
          "BAD_REQUEST",
          "INTERNAL_SERVER_ERROR",
        ],
      },
      requestId: { type: "string", format: "uuid" },
      details: {
        description: "Informasi tambahan error operasional (bisa berupa object atau string sesuai sumber error).",
      },
    },
    example: contohErrorValidasi,
  },
};

const responsError = (deskripsi: string, contoh: Record<string, unknown>): ResponsDokumen =>
  responsJson(deskripsi, { $ref: "#/components/schemas/ResponsError" }, contoh);

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Sistem Informasi Absensi Mahasiswa — Della Kartika",
    version: "1.0.0",
    description:
      "Kontrak OpenAPI 3.1.0 untuk REST API Absensi Mahasiswa (NIM 240160221008, Kelas SI-VA).",
  },
  servers: [
    {
      url: "http://localhost:3015",
      description: "Server lokal Final Project UAS",
    },
  ],
  tags: [
    { name: "Kesehatan", description: "Pemeriksaan status operasional server" },
    { name: "Auth", description: "Registrasi, login JWT, dan profil pengguna terautentikasi" },
    { name: "Absensi", description: "Pengelolaan data absensi anggota mahasiswa (terproteksi JWT & RBAC)" },
    { name: "Dokumentasi", description: "Spesifikasi OpenAPI JSON dan penampil HTML" },
  ],
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Mendaftarkan akun pengguna mahasiswa baru",
        description:
          "Membuat akun baru dengan hash scrypt asinkron; peran publik selalu ditetapkan menjadi MAHASISWA.",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          description: "nim (8-20 digit), nama (2-100 karakter), email valid, dan password minimal 8 karakter.",
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nim", "nama", "email", "password"],
                properties: {
                  nim: { type: "string" },
                  nama: { type: "string" },
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 },
                },
              },
              example: {
                nim: "240160221099",
                nama: "Pengguna Contoh",
                email: "contoh@si-va.local",
                password: "PasswordAman123!",
              },
            },
          },
        },
        responses: {
          "201": responsJson("Registrasi pengguna berhasil", {
            type: "object",
            required: ["success", "message", "data"],
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: { type: "object" },
            },
          }),
          "400": responsError("Input registrasi tidak valid", contohErrorValidasi),
          "409": responsError("Email atau NIM sudah terdaftar", {
            ...contohErrorValidasi,
            code: "CONFLICT",
            message: "Alamat email sudah terdaftar dalam sistem",
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login pengguna dan memperoleh JWT Access Token",
        description:
          "Memverifikasi email dan kata sandi menggunakan scrypt + timingSafeEqual, lalu mengembalikan JWT Bearer token.",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          description: "Email dan password terdaftar.",
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                },
              },
              example: {
                email: "admin@si-va.local",
                password: "********",
              },
            },
          },
        },
        responses: {
          "200": responsJson("Login berhasil dan JWT diterbitkan", {
            type: "object",
            required: ["success", "message", "data"],
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: { type: "object" },
            },
          }),
          "400": responsError("Format login tidak valid", contohErrorValidasi),
          "401": responsError("Email atau kata sandi tidak cocok", {
            ...contohErrorValidasi,
            code: "UNAUTHORIZED",
            message: "Email atau kata sandi tidak cocok",
          }),
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Mengambil profil pengguna yang sedang login",
        description: "Memerlukan header Authorization: Bearer <token> yang valid.",
        operationId: "profilPengguna",
        responses: {
          "200": responsJson("Profil pengguna berhasil diambil", {
            type: "object",
            required: ["success", "message", "data"],
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              data: { type: "object" },
            },
          }),
          "401": responsError("Token tidak tersedia atau tidak valid", {
            ...contohErrorValidasi,
            code: "UNAUTHORIZED",
            message: "Akses ditolak: Header Authorization tidak ditemukan",
          }),
        },
      },
    },
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status liveness server",
        description:
          "Mengembalikan status hidup proses aplikasi, environment aktif, versi, uptimeDetik, dan requestId tanpa memanggil database.",
        operationId: "periksaKesehatan",
        responses: {
          "200": responsJson("Server beroperasi normal", {
            $ref: "#/components/schemas/ResponsSehat",
          }),
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status readiness server dan database",
        description:
          "Memeriksa kelayakan konfigurasi tervalidasi dan konektivitas database SQLite sebelum instance menerima trafik (200 siap / 503 belum).",
        operationId: "periksaKesiapan",
        responses: {
          "200": responsJson("Instance siap menerima trafik", {
            $ref: "#/components/schemas/ResponsSiap",
          }),
          "503": responsJson("Instance belum siap menerima trafik", {
            $ref: "#/components/schemas/ResponsSiap",
          }),
        },
      },
    },
    "/api/absensi": {
      get: {
        tags: ["Absensi"],
        summary: "Mengambil daftar absensi mahasiswa",
        description:
          "Menampilkan seluruh catatan absensi beserta relasi anggota, dengan opsi filter status dan pencarian teks tidak sensitif huruf besar/kecil. Endpoint alias /absensi juga tersedia.",
        operationId: "daftarAbsensi",
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            description: "Filter status kehadiran (Hadir, Izin, Sakit, Alpa; case-insensitive).",
            schema: { type: "string", enum: ["Hadir", "Izin", "Sakit", "Alpa"] },
            example: "Hadir",
          },
          {
            name: "search",
            in: "query",
            required: false,
            description: "Kata kunci pencarian (status, keterangan, nama, prodi, atau NIM), maksimal 100 karakter.",
            schema: { type: "string", maxLength: 100 },
            example: "praktikum",
          },
        ],
        responses: {
          "200": responsJson("Daftar absensi berhasil diambil", {
            $ref: "#/components/schemas/ResponsDaftarAbsensi",
          }),
          "400": responsError("Parameter filter query tidak valid", contohErrorValidasi),
          "500": responsError("Kesalahan internal server/database", {
            ...contohErrorValidasi,
            code: "INTERNAL_SERVER_ERROR",
            message: "Terjadi kesalahan pada server",
            details: undefined,
          }),
        },
      },
      post: {
        tags: ["Absensi"],
        summary: "Menambahkan data absensi baru",
        description:
          "Memvalidasi payload kehadiran dan menyimpan catatan absensi baru ke SQLite melalui Prisma.",
        operationId: "tambahAbsensi",
        requestBody: {
          required: true,
          description: "anggotaId, tanggal, dan status wajib diisi; waktuMasuk dan keterangan opsional.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AbsensiBaru" },
              example: contohAbsensiBaru,
            },
          },
        },
        responses: {
          "201": responsJson("Absensi berhasil ditambahkan", {
            $ref: "#/components/schemas/ResponsAbsensi",
          }, {
            success: true,
            message: "Absensi berhasil ditambahkan",
            data: contohAbsensi,
          }),
          "400": responsError(
            "Input absensi tidak valid, JSON rusak, atau anggotaId tidak ditemukan (Prisma P2003)",
            contohErrorValidasi
          ),
          "500": responsError("Kesalahan internal server/database", {
            success: false,
            message: "Terjadi kesalahan pada server",
            code: "INTERNAL_SERVER_ERROR",
            requestId: contohErrorValidasi.requestId,
          }),
        },
      },
    },
    "/api/absensi/{id}": {
      get: {
        tags: ["Absensi"],
        summary: "Mengambil detail satu data absensi",
        description: "Mengambil satu record absensi beserta data anggota berdasarkan ID integer positif.",
        operationId: "detailAbsensi",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID absensi berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "200": responsJson("Detail absensi berhasil diambil", {
            $ref: "#/components/schemas/ResponsAbsensi",
          }),
          "400": responsError("Parameter ID tidak valid", {
            ...contohErrorValidasi,
            message: "ID absensi harus berupa bilangan bulat positif",
            details: { field: "id" },
          }),
          "404": responsError("Data absensi tidak ditemukan", contohErrorNotFound),
          "500": responsError("Kesalahan internal server/database", {
            success: false,
            message: "Terjadi kesalahan pada server",
            code: "INTERNAL_SERVER_ERROR",
            requestId: contohErrorValidasi.requestId,
          }),
        },
      },
      patch: {
        tags: ["Absensi"],
        summary: "Memperbarui sebagian data absensi",
        description: "Memperbarui satu atau lebih field absensi berdasarkan ID.",
        operationId: "ubahAbsensi",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID absensi yang akan diperbarui.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        requestBody: {
          required: true,
          description: "Objek JSON berisi minimal satu field perubahan absensi.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AbsensiPerubahan" },
              example: { status: "Izin", keterangan: "Izin kegiatan kampus" },
            },
          },
        },
        responses: {
          "200": responsJson("Absensi berhasil diperbarui", {
            $ref: "#/components/schemas/ResponsAbsensi",
          }, {
            success: true,
            message: "Absensi berhasil diperbarui",
            data: contohAbsensi,
          }),
          "400": responsError("ID atau body perubahan absensi tidak valid", contohErrorValidasi),
          "404": responsError("Data absensi tidak ditemukan (Prisma P2025)", contohErrorNotFound),
          "500": responsError("Kesalahan internal server/database", {
            success: false,
            message: "Terjadi kesalahan pada server",
            code: "INTERNAL_SERVER_ERROR",
            requestId: contohErrorValidasi.requestId,
          }),
        },
      },
      delete: {
        tags: ["Absensi"],
        summary: "Menghapus data absensi berdasarkan ID",
        description: "Menghapus satu data absensi dan mengembalikan HTTP 204 tanpa body JSON.",
        operationId: "hapusAbsensi",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID absensi yang akan dihapus.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Data absensi berhasil dihapus tanpa body JSON (No Content).",
            headers: headerRequestId,
          },
          "400": responsError("Parameter ID tidak valid", {
            ...contohErrorValidasi,
            message: "ID absensi harus berupa bilangan bulat positif",
            details: { field: "id" },
          }),
          "404": responsError("Data absensi tidak ditemukan (Prisma P2025)", contohErrorNotFound),
          "500": responsError("Kesalahan internal server/database", {
            success: false,
            message: "Terjadi kesalahan pada server",
            code: "INTERNAL_SERVER_ERROR",
            requestId: contohErrorValidasi.requestId,
          }),
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Mengambil dokumen OpenAPI 3.1.0 dalam format JSON",
        description: "Menyajikan dokumen kontrak OpenAPI lengkap untuk dibaca tool maupun client.",
        operationId: "bacaDokumenOpenAPI",
        responses: {
          "200": {
            description: "Dokumen OpenAPI 3.1.0",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Menampilkan halaman HTML dokumentasi API",
        description: "Menghasilkan halaman HTML interaktif sederhana dari objek dokumenOpenAPI yang sama.",
        operationId: "bacaHalamanDokumentasi",
        responses: {
          "200": {
            description: "Halaman HTML dokumentasi API",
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
    schemas: skema,
    responses: {
      ValidasiGagal: responsError("Input atau parameter tidak valid", contohErrorValidasi),
      TidakDitemukan: responsError("Data atau endpoint tidak ditemukan", contohErrorNotFound),
    },
  },
};
