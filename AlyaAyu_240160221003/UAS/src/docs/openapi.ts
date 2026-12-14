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
  operationId: string;
  security?: Record<string, string[]>[];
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
};

const headerRequestId: Record<string, { description: string; schema: Skema }> = {
  "X-Request-Id": {
    description: "Pengenal unik request untuk pelacakan log dan diagnosa error.",
    schema: { type: "string" },
  },
};

const responsError = (
  description: string,
  code: string,
  message: string,
  details?: string[],
): ResponsDokumen => ({
  description,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ResponsError" },
      example: {
        success: false,
        code,
        message,
        ...(details !== undefined ? { details } : {}),
        requestId: "req-contoh-001",
      },
    },
  },
});

const securityBearer: Record<string, string[]>[] = [{ bearerAuth: [] }];

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Sistem Informasi Perpustakaan (SI-VA Backend)",
    version: "1.0.0",
    description:
      "Kontrak OpenAPI 3.1 resmi untuk backend Sistem Informasi Perpustakaan (Alya Ayu Meysha — 240160221003), mencakup autentikasi JWT, manajemen buku dengan ISBN, manajemen anggota, transaksi peminjaman & pengembalian atomik, serta pemeriksaan kesehatan layanan.",
  },
  servers: [
    {
      url: "http://localhost:3015",
      description: "Server aplikasi Final Project UAS (pengembangan / production lokal)",
    },
  ],
  tags: [
    { name: "Sistem", description: "Informasi API, health check, dan dokumen kontrak OpenAPI" },
    { name: "Autentikasi", description: "Registrasi akun mahasiswa dan login JWT" },
    { name: "Profil & Admin", description: "Endpoint terproteksi berbasis klaim JWT dan role" },
    { name: "Buku", description: "Katalog dan pengelolaan koleksi buku perpustakaan beserta validasi ISBN" },
    { name: "Anggota", description: "Pengelolaan data anggota perpustakaan (wajib JWT)" },
    { name: "Transaksi", description: "Transaksi peminjaman dan pengembalian buku secara atomik (wajib JWT)" },
  ],
  paths: {
    "/": {
      get: {
        tags: ["Sistem"],
        summary: "Menampilkan ringkasan metadata API dan daftar endpoint utama",
        operationId: "ambilInfoApi",
        responses: {
          "200": {
            description: "Informasi dasar API berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsInfoApi" },
                example: {
                  success: true,
                  project: "Sistem Informasi Perpustakaan — Final Project UAS (Pertemuan 16)",
                  author: "Alya Ayu Meysha (240160221003)",
                  endpoints: [
                    "/health",
                    "/ready",
                    "/api/health",
                    "/openapi.json",
                    "/docs",
                    "/auth/register",
                    "/auth/login",
                    "/protected/me",
                    "/protected/pengguna",
                    "/buku",
                    "/anggota",
                    "/peminjaman",
                    "/pengembalian",
                  ],
                },
              },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        tags: ["Sistem"],
        summary: "Memeriksa liveness proses HTTP tanpa menyentuh database",
        operationId: "cekHealth",
        responses: {
          "200": {
            description: "Server Express aktif dan menerima permintaan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsHealth" },
                example: {
                  success: true,
                  data: {
                    status: "up",
                    versi: "1.0.0",
                    lingkungan: "development",
                    uptimeDetik: 12,
                  },
                  requestId: "req-contoh-001",
                },
              },
            },
          },
        },
      },
    },
    "/ready": {
      get: {
        tags: ["Sistem"],
        summary: "Memeriksa kesiapan konfigurasi dan koneksi database SQLite sebelum menerima trafik",
        operationId: "cekReadiness",
        responses: {
          "200": {
            description: "Konfigurasi valid dan koneksi database SQLite siap menerima trafik.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsReady" },
                example: {
                  success: true,
                  data: {
                    status: "siap",
                    uptimeDetik: 12,
                    versi: "1.0.0",
                    lingkungan: "production",
                    pemeriksaan: {
                      konfigurasi: true,
                      database: true,
                    },
                  },
                  requestId: "req-contoh-001",
                },
              },
            },
          },
          "503": {
            description: "Layanan belum siap menerima trafik karena konfigurasi atau database bermasalah.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsReadyGagal" },
                example: {
                  success: false,
                  data: {
                    status: "belum",
                    uptimeDetik: 12,
                    versi: "1.0.0",
                    lingkungan: "production",
                    pemeriksaan: {
                      konfigurasi: true,
                      database: false,
                    },
                  },
                  requestId: "req-contoh-001",
                },
              },
            },
          },
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Sistem"],
        summary: "Memeriksa koneksi API beserta database SQLite melalui Prisma",
        operationId: "cekApiHealth",
        responses: {
          "200": {
            description: "API dan koneksi database SQLite berjalan normal.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPesan" },
                example: {
                  success: true,
                  message: "API dan database terhubung",
                },
              },
            },
          },
          "500": responsError(
            "Koneksi database gagal atau terjadi kesalahan internal server.",
            "INTERNAL",
            "Terjadi kesalahan pada server",
          ),
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Sistem"],
        summary: "Mengunduh spesifikasi lengkap OpenAPI 3.1 dalam format JSON",
        operationId: "ambilOpenApiJson",
        responses: {
          "200": {
            description: "Dokumen OpenAPI 3.1 berhasil disajikan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/DokumenKontrakRingkas" },
                example: {
                  openapi: "3.1.0",
                  info: {
                    title: "API Sistem Informasi Perpustakaan (SI-VA Backend)",
                    version: "1.0.0",
                  },
                  paths: {},
                  components: {},
                },
              },
            },
          },
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Sistem"],
        summary: "Menampilkan halaman dokumentasi API HTML untuk browser",
        operationId: "bukaDokumentasiHtml",
        responses: {
          "200": {
            description: "Halaman HTML dokumentasi interaktif sederhana berhasil dirender.",
            headers: headerRequestId,
            content: {
              "text/html": {
                schema: { type: "string" },
                example: "<!doctype html><html lang=\"id\">...</html>",
              },
            },
          },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Mendaftarkan akun pengguna baru dengan role default mahasiswa",
        operationId: "registerPengguna",
        requestBody: {
          required: true,
          description: "Data kredensial akun baru. Field role dilarang dikirim oleh klien.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PayloadRegister" },
              example: {
                nama: "Alya Ayu Meysha",
                email: "alya@kampus.ac.id",
                password: "PasswordAman123!",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Akun baru berhasil dibuat.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPengguna" },
                example: {
                  success: true,
                  message: "Akun berhasil dibuat",
                  data: {
                    id: 1,
                    nama: "Alya Ayu Meysha",
                    email: "alya@kampus.ac.id",
                    role: "mahasiswa",
                    createdAt: "2026-12-01T08:00:00.000Z",
                  },
                },
              },
            },
          },
          "400": responsError("Payload registrasi tidak valid.", "VALIDATION_ERROR", "Validasi gagal", [
            "password wajib berupa string minimal 8 karakter",
          ]),
          "409": responsError("Email sudah terdaftar di sistem.", "CONFLICT", "Data sudah terdaftar"),
          "429": responsError(
            "Melebihi batas permintaan autentikasi.",
            "RATE_LIMITED",
            "Terlalu banyak permintaan autentikasi, coba lagi nanti",
          ),
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Melakukan autentikasi email dan password untuk memperoleh token JWT",
        operationId: "loginPengguna",
        requestBody: {
          required: true,
          description: "Email dan password terdaftar.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PayloadLogin" },
              example: {
                email: "alya@kampus.ac.id",
                password: "PasswordAman123!",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login berhasil dan mengembalikan profil pengguna beserta Bearer JWT.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsLogin" },
                example: {
                  success: true,
                  message: "Login berhasil",
                  data: {
                    id: 1,
                    nama: "Alya Ayu Meysha",
                    email: "alya@kampus.ac.id",
                    role: "mahasiswa",
                    createdAt: "2026-12-01T08:00:00.000Z",
                    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                  },
                },
              },
            },
          },
          "400": responsError("Format email atau password tidak valid.", "VALIDATION_ERROR", "Validasi gagal", [
            "email harus memiliki format yang valid",
          ]),
          "401": responsError(
            "Email atau password tidak sesuai.",
            "UNAUTHORIZED",
            "Email atau password tidak sesuai",
          ),
          "429": responsError(
            "Melebihi batas percobaan login.",
            "RATE_LIMITED",
            "Terlalu banyak permintaan autentikasi, coba lagi nanti",
          ),
        },
      },
    },
    "/protected/me": {
      get: {
        tags: ["Profil & Admin"],
        summary: "Mengambil profil pengguna yang sedang terautentikasi dari klaim JWT",
        operationId: "ambilProfilSaya",
        security: securityBearer,
        responses: {
          "200": {
            description: "Profil pengguna berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPengguna" },
                example: {
                  success: true,
                  message: "Profil berhasil diambil",
                  data: {
                    id: 1,
                    nama: "Alya Ayu Meysha",
                    email: "alya@kampus.ac.id",
                    role: "mahasiswa",
                    createdAt: "2026-12-01T08:00:00.000Z",
                  },
                },
              },
            },
          },
          "401": responsError(
            "Token Bearer tidak ada, kedaluwarsa, atau tidak valid.",
            "UNAUTHORIZED",
            "Autentikasi diperlukan",
          ),
          "404": responsError("Akun pengguna dari klaim token tidak ditemukan.", "NOT_FOUND", "Pengguna tidak ditemukan"),
        },
      },
    },
    "/protected/pengguna": {
      get: {
        tags: ["Profil & Admin"],
        summary: "Mengambil seluruh daftar pengguna (khusus role dosen)",
        operationId: "daftarPengguna",
        security: securityBearer,
        responses: {
          "200": {
            description: "Daftar pengguna berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarPengguna" },
                example: {
                  success: true,
                  message: "Daftar pengguna berhasil diambil",
                  data: [
                    {
                      id: 1,
                      nama: "Dosen Penguji",
                      email: "dosen@kampus.ac.id",
                      role: "dosen",
                    },
                  ],
                },
              },
            },
          },
          "401": responsError("Token Bearer wajib disertakan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError(
            "Role pengguna bukan dosen.",
            "FORBIDDEN",
            "Anda tidak memiliki izin untuk endpoint ini",
          ),
        },
      },
    },
    "/buku": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil daftar buku dengan filter opsional judul dan stok minimum",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Filter sebagian judul buku (maksimal 100 karakter, tanpa karakter kontrol).",
            schema: { type: "string", maxLength: 100 },
            example: "Basis Data",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Filter stok minimum buku berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": {
            description: "Daftar buku berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarBuku" },
                example: {
                  success: true,
                  total: 1,
                  data: [
                    {
                      id: 1,
                      isbn: "9780132350884",
                      judul: "Pemrograman Web Backend",
                      penulis: "Alya Ayu Meysha",
                      tahun: 2026,
                      stok: 5,
                    },
                  ],
                },
              },
            },
          },
          "400": responsError("Query filter judul atau minStok tidak valid.", "VALIDATION_ERROR", "Validasi query gagal", [
            "minStok harus berupa bilangan bulat non-negatif",
          ]),
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan data buku baru (khusus role dosen atau staf)",
        operationId: "tambahBuku",
        security: securityBearer,
        requestBody: {
          required: true,
          description: "Data buku baru yang memenuhi batasan validasi.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: {
                isbn: "9780134685991",
                judul: "Arsitektur REST API",
                penulis: "Muhammad Zaky",
                tahun: 2026,
                stok: 7,
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Data buku baru berhasil disimpan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBukuPesan" },
                example: {
                  success: true,
                  message: "Data buku berhasil ditambahkan",
                  data: {
                    id: 2,
                    isbn: "9780134685991",
                    judul: "Arsitektur REST API",
                    penulis: "Muhammad Zaky",
                    tahun: 2026,
                    stok: 7,
                  },
                },
              },
            },
          },
          "400": responsError("Data buku tidak memenuhi validasi.", "VALIDATION_ERROR", "Data tidak valid", [
            "Field 'tahun' harus berupa angka antara 1000 sampai 2100",
          ]),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError(
            "Role tidak memiliki izin menambah buku.",
            "FORBIDDEN",
            "Anda tidak memiliki izin untuk endpoint ini",
          ),
          "409": responsError("ISBN buku sudah terdaftar.", "CONFLICT", "Data dengan nilai unik tersebut sudah ada"),
        },
      },
    },
    "/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail satu buku berdasarkan ID positif",
        operationId: "ambilBukuById",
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
          "200": {
            description: "Data buku ditemukan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
                example: {
                  success: true,
                  data: {
                    id: 1,
                    isbn: "9780132350884",
                    judul: "Pemrograman Web Backend",
                    penulis: "Alya Ayu Meysha",
                    tahun: 2026,
                    stok: 5,
                  },
                },
              },
            },
          },
          "400": responsError("Parameter ID buku bukan bilangan bulat positif.", "VALIDATION_ERROR", "Data tidak valid", [
            "Parameter ID buku harus berupa angka positif",
          ]),
          "404": responsError("Buku dengan ID tersebut tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Memperbarui sebagian data buku (khusus role dosen atau staf)",
        operationId: "perbaruiBuku",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku yang akan diperbarui.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        requestBody: {
          required: true,
          description: "Minimal satu field dari judul, penulis, tahun, atau stok.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuUpdate" },
              example: {
                stok: 10,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Data buku berhasil diperbarui.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBukuPesan" },
                example: {
                  success: true,
                  message: "Data buku berhasil diperbarui",
                  data: {
                    id: 1,
                    isbn: "9780132350884",
                    judul: "Pemrograman Web Backend",
                    penulis: "Alya Ayu Meysha",
                    tahun: 2026,
                    stok: 10,
                  },
                },
              },
            },
          },
          "400": responsError("ID atau body pembaruan buku tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role tidak diizinkan mengubah buku.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Buku dengan ID tersebut tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus data buku berdasarkan ID (khusus role dosen atau staf)",
        operationId: "hapusBuku",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku yang akan dihapus.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus tanpa body respons.",
            headers: headerRequestId,
          },
          "400": responsError("Parameter ID buku tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role tidak diizinkan menghapus buku.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Buku dengan ID tersebut tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
          "409": responsError(
            "Buku masih memiliki histori peminjaman.",
            "CONFLICT",
            "Buku tidak dapat dihapus karena masih memiliki histori peminjaman",
          ),
        },
      },
    },
    "/anggota": {
      get: {
        tags: ["Anggota"],
        summary: "Mengambil daftar seluruh anggota perpustakaan (wajib autentikasi JWT)",
        operationId: "daftarAnggota",
        security: securityBearer,
        responses: {
          "200": {
            description: "Daftar anggota berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarAnggota" },
                example: {
                  success: true,
                  total: 1,
                  data: [
                    {
                      id: 1,
                      nama: "Alya Ayu Meysha",
                      nim: "240160221003",
                      jurusan: "Sistem Informasi",
                    },
                  ],
                },
              },
            },
          },
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
        },
      },
      post: {
        tags: ["Anggota"],
        summary: "Menambahkan anggota perpustakaan baru (khusus role dosen atau staf)",
        operationId: "tambahAnggota",
        security: securityBearer,
        requestBody: {
          required: true,
          description: "Data anggota baru lengkap beserta NIM unik.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaBaru" },
              example: {
                nama: "Imam Abdillah Aulia",
                nim: "240160221099",
                jurusan: "Sistem Informasi",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Data anggota berhasil ditambahkan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsAnggotaPesan" },
                example: {
                  success: true,
                  message: "Anggota berhasil ditambahkan",
                  data: {
                    id: 1,
                    nama: "Imam Abdillah Aulia",
                    nim: "240160221099",
                    jurusan: "Sistem Informasi",
                  },
                },
              },
            },
          },
          "400": responsError("Data anggota tidak valid.", "VALIDATION_ERROR", "Data tidak valid", [
            "Field 'nim' wajib diisi",
          ]),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role tidak diizinkan menambah anggota.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "409": responsError("NIM anggota sudah terdaftar.", "CONFLICT", "Data dengan nilai unik tersebut sudah ada"),
        },
      },
    },
    "/anggota/{id}": {
      get: {
        tags: ["Anggota"],
        summary: "Mengambil detail satu anggota berdasarkan ID (wajib autentikasi JWT)",
        operationId: "ambilAnggotaById",
        security: securityBearer,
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
          "200": {
            description: "Data anggota ditemukan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsAnggota" },
                example: {
                  success: true,
                  data: {
                    id: 1,
                    nama: "Alya Ayu Meysha",
                    nim: "240160221003",
                    jurusan: "Sistem Informasi",
                  },
                },
              },
            },
          },
          "400": responsError("Parameter ID anggota tidak valid.", "VALIDATION_ERROR", "Data tidak valid", [
            "ID anggota tidak valid",
          ]),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "404": responsError("Anggota tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
        },
      },
      patch: {
        tags: ["Anggota"],
        summary: "Memperbarui sebagian data anggota (khusus role dosen atau staf)",
        operationId: "perbaruiAnggota",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota yang diperbarui.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        requestBody: {
          required: true,
          description: "Minimal satu field dari nama, nim, atau jurusan.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AnggotaUpdate" },
              example: {
                jurusan: "Teknik Informatika",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Data anggota berhasil diperbarui.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsAnggotaPesan" },
              },
            },
          },
          "400": responsError("Input pembaruan anggota tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role tidak diizinkan mengubah anggota.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Anggota tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
          "409": responsError("NIM baru bentrok dengan anggota lain.", "CONFLICT", "Data dengan nilai unik tersebut sudah ada"),
        },
      },
      delete: {
        tags: ["Anggota"],
        summary: "Menghapus data anggota berdasarkan ID (khusus role dosen atau staf)",
        operationId: "hapusAnggota",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID anggota yang dihapus.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Data anggota berhasil dihapus.",
            headers: headerRequestId,
          },
          "400": responsError("Parameter ID anggota tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role tidak diizinkan menghapus anggota.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Anggota tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
          "409": responsError(
            "Anggota masih memiliki histori peminjaman.",
            "CONFLICT",
            "Anggota tidak dapat dihapus karena masih memiliki histori peminjaman",
          ),
        },
      },
    },
    "/peminjaman": {
      get: {
        tags: ["Transaksi"],
        summary: "Mengambil daftar transaksi peminjaman (dosen/staf semua, mahasiswa hanya miliknya)",
        operationId: "daftarPeminjaman",
        security: securityBearer,
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            description: "Filter status transaksi: DIPINJAM, SEBAGIAN_DIKEMBALIKAN, atau SELESAI.",
            schema: { type: "string", enum: ["DIPINJAM", "SEBAGIAN_DIKEMBALIKAN", "SELESAI"] },
            example: "DIPINJAM",
          },
          {
            name: "anggotaId",
            in: "query",
            required: false,
            description: "Filter ID anggota berupa bilangan bulat positif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "200": {
            description: "Daftar transaksi peminjaman berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarPeminjaman" },
                example: {
                  success: true,
                  total: 1,
                  data: [
                    {
                      id: 1,
                      kodeTransaksi: "PJM-20261214-A1B2C3D4",
                      anggotaId: 1,
                      penggunaId: 2,
                      tanggalPinjam: "2026-12-14T10:00:00.000Z",
                      tanggalJatuhTempo: "2026-12-21T00:00:00.000Z",
                      tanggalSelesai: null,
                      status: "DIPINJAM",
                      catatan: "Pinjaman praktikum",
                      createdAt: "2026-12-14T10:00:00.000Z",
                      updatedAt: "2026-12-14T10:00:00.000Z",
                      anggota: {
                        id: 1,
                        nama: "Mahasiswa Demo",
                        nim: "240160221001",
                        jurusan: "Sistem Informasi",
                        penggunaId: 3,
                      },
                      pengguna: {
                        id: 2,
                        nama: "Staf Demo",
                        email: "staf@perpustakaan.test",
                        role: "staf",
                      },
                      detail: [
                        {
                          id: 1,
                          peminjamanId: 1,
                          bukuId: 1,
                          judulBuku: "Clean Code",
                          isbnBuku: "9780132350884",
                          jumlah: 2,
                          jumlahDikembalikan: 0,
                          buku: {
                            id: 1,
                            isbn: "9780132350884",
                            judul: "Clean Code",
                            penulis: "Robert C. Martin",
                            tahun: 2008,
                            stok: 3,
                          },
                        },
                      ],
                      pengembalian: [],
                    },
                  ],
                },
              },
            },
          },
          "400": responsError("Parameter query status atau anggotaId tidak valid.", "VALIDATION_ERROR", "Validasi query peminjaman gagal"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
        },
      },
      post: {
        tags: ["Transaksi"],
        summary: "Membuat transaksi peminjaman baru dan mengurangi stok atomik (khusus dosen atau staf)",
        operationId: "buatPeminjaman",
        security: securityBearer,
        requestBody: {
          required: true,
          description:
            "Data peminjaman header-detail. Field penggunaId tidak diterima di body karena identitas pencatat diambil dari JWT.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PeminjamanBaru" },
              example: {
                anggotaId: 1,
                tanggalPinjam: "2026-12-14T10:00:00.000Z",
                tanggalJatuhTempo: "2026-12-21T00:00:00.000Z",
                catatan: "Pinjaman semester ganjil",
                detail: [{ bukuId: 1, jumlah: 2 }],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Transaksi peminjaman berhasil dibuat dan stok buku diperbarui secara atomik.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPeminjamanPesan" },
              },
            },
          },
          "400": responsError("Payload peminjaman tidak valid (detail kosong, tanggal jatuh tempo mundur, atau field terlarang).", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role mahasiswa tidak diizinkan membuat transaksi peminjaman.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Anggota atau buku pada detail peminjaman tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
          "409": responsError("Stok salah satu buku tidak mencukupi; seluruh transaksi di-rollback.", "CONFLICT", "Stok buku tidak mencukupi"),
        },
      },
    },
    "/peminjaman/{id}": {
      get: {
        tags: ["Transaksi"],
        summary: "Mengambil detail transaksi peminjaman berdasarkan ID (mahasiswa hanya miliknya sendiri)",
        operationId: "ambilPeminjamanById",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID transaksi peminjaman berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "200": {
            description: "Detail transaksi peminjaman ditemukan.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPeminjaman" },
              },
            },
          },
          "400": responsError("Parameter ID peminjaman tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Mahasiswa dilarang mengakses transaksi milik anggota lain.", "FORBIDDEN", "Anda tidak memiliki izin untuk mengakses transaksi peminjaman ini"),
          "404": responsError("Transaksi peminjaman tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
        },
      },
    },
    "/peminjaman/{id}/pengembalian": {
      post: {
        tags: ["Transaksi"],
        summary: "Memproses pengembalian sebagian atau penuh dan memulihkan stok atomik (khusus dosen atau staf)",
        operationId: "prosesPengembalian",
        security: securityBearer,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID transaksi peminjaman yang dikembalikan.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        requestBody: {
          required: false,
          description:
            "Opsional. Jika detail tidak disertakan, seluruh sisa buku pada transaksi akan dikembalikan penuh.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PengembalianBaru" },
              example: {
                tanggalKembali: "2026-12-15T10:00:00.000Z",
                catatan: "Pengembalian sebagian",
                detail: [{ bukuId: 1, jumlah: 1 }],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Pengembalian berhasil diproses dan status peminjaman diperbarui.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsPengembalianPesan" },
              },
            },
          },
          "400": responsError("Payload pengembalian atau tanggal kembali tidak valid.", "VALIDATION_ERROR", "Data tidak valid"),
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
          "403": responsError("Role mahasiswa tidak diizinkan memproses pengembalian.", "FORBIDDEN", "Anda tidak memiliki izin untuk endpoint ini"),
          "404": responsError("Transaksi peminjaman tidak ditemukan.", "NOT_FOUND", "Resource tidak ditemukan"),
          "409": responsError("Transaksi sudah SELESAI atau jumlah pengembalian melebihi sisa pinjaman.", "CONFLICT", "Transaksi peminjaman sudah selesai dikembalikan"),
        },
      },
    },
    "/pengembalian": {
      get: {
        tags: ["Transaksi"],
        summary: "Mengambil daftar histori pengembalian (dosen/staf semua, mahasiswa hanya miliknya)",
        operationId: "daftarPengembalian",
        security: securityBearer,
        responses: {
          "200": {
            description: "Daftar histori pengembalian berhasil diambil.",
            headers: headerRequestId,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarPengembalian" },
              },
            },
          },
          "401": responsError("Autentikasi Bearer JWT diperlukan.", "UNAUTHORIZED", "Autentikasi diperlukan"),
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
        description: "Token JWT hasil POST /auth/login dikirim melalui header Authorization: Bearer <token>.",
      },
    },
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "isbn", "judul", "penulis", "tahun", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          isbn: { type: "string", pattern: "^97[89]\\d{10}$" },
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
      },
      BukuBaru: {
        type: "object",
        required: ["isbn", "judul", "penulis", "tahun", "stok"],
        properties: {
          isbn: { type: "string", minLength: 10, maxLength: 20 },
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
      },
      BukuUpdate: {
        type: "object",
        properties: {
          isbn: { type: "string", minLength: 10, maxLength: 20 },
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1 },
          tahun: { type: "integer", minimum: 1000, maximum: 2100 },
          stok: { type: "integer", minimum: 0, maximum: 2147483647 },
        },
      },
      Anggota: {
        type: "object",
        required: ["id", "nama", "nim", "jurusan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 1 },
          nim: { type: "string", minLength: 1 },
          jurusan: { type: "string", minLength: 1 },
          penggunaId: { type: ["integer", "null"], minimum: 1 },
        },
      },
      AnggotaBaru: {
        type: "object",
        required: ["nama", "nim", "jurusan"],
        properties: {
          nama: { type: "string", minLength: 1 },
          nim: { type: "string", minLength: 1 },
          jurusan: { type: "string", minLength: 1 },
          penggunaId: { type: ["integer", "null"], minimum: 1 },
        },
      },
      AnggotaUpdate: {
        type: "object",
        properties: {
          nama: { type: "string", minLength: 1 },
          nim: { type: "string", minLength: 1 },
          jurusan: { type: "string", minLength: 1 },
          penggunaId: { type: ["integer", "null"], minimum: 1 },
        },
      },
      PenggunaPublik: {
        type: "object",
        required: ["id", "nama", "email", "role", "createdAt"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 1 },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["mahasiswa", "dosen", "staf"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      PenggunaRingkas: {
        type: "object",
        required: ["id", "nama", "email", "role"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 1 },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["mahasiswa", "dosen", "staf"] },
        },
      },
      PayloadRegister: {
        type: "object",
        required: ["nama", "email", "password"],
        properties: {
          nama: { type: "string", minLength: 1 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
        },
      },
      PayloadLogin: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8 },
        },
      },
      DataLogin: {
        type: "object",
        required: ["id", "nama", "email", "role", "createdAt", "token"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 1 },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["mahasiswa", "dosen", "staf"] },
          createdAt: { type: "string", format: "date-time" },
          token: { type: "string", minLength: 1 },
        },
      },
      ResponsInfoApi: {
        type: "object",
        required: ["success", "project", "author", "endpoints"],
        properties: {
          success: { type: "boolean", enum: [true] },
          project: { type: "string", minLength: 1 },
          author: { type: "string", minLength: 1 },
          endpoints: { type: "array", items: { type: "string" } },
        },
      },
      StatusHealth: {
        type: "object",
        required: ["status", "versi", "lingkungan", "uptimeDetik"],
        properties: {
          status: { type: "string", enum: ["up"] },
          versi: { type: "string", minLength: 1 },
          lingkungan: { type: "string", enum: ["development", "test", "production"] },
          uptimeDetik: { type: "integer", minimum: 0 },
        },
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/StatusHealth" },
          requestId: { type: "string", minLength: 1 },
        },
      },
      PemeriksaanKesiapan: {
        type: "object",
        required: ["konfigurasi", "database"],
        properties: {
          konfigurasi: { type: "boolean" },
          database: { type: "boolean" },
        },
      },
      DataReady: {
        type: "object",
        required: ["status", "uptimeDetik", "versi", "lingkungan", "pemeriksaan"],
        properties: {
          status: { type: "string", enum: ["siap", "belum"] },
          uptimeDetik: { type: "integer", minimum: 0 },
          versi: { type: "string", minLength: 1 },
          lingkungan: { type: "string", enum: ["development", "test", "production"] },
          pemeriksaan: { $ref: "#/components/schemas/PemeriksaanKesiapan" },
          masalah: { type: "array", items: { type: "string" } },
        },
      },
      ResponsReady: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/DataReady" },
          requestId: { type: "string", minLength: 1 },
        },
      },
      ResponsReadyGagal: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean", enum: [false] },
          data: { $ref: "#/components/schemas/DataReady" },
          requestId: { type: "string", minLength: 1 },
        },
      },
      ResponsPesan: {
        type: "object",
        required: ["success", "message"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
        },
      },
      DokumenKontrakRingkas: {
        type: "object",
        required: ["openapi", "info", "paths", "components"],
        properties: {
          openapi: { type: "string", minLength: 1 },
          info: { type: "object" },
          paths: { type: "object" },
          components: { type: "object" },
        },
      },
      ResponsPengguna: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/PenggunaPublik" },
        },
      },
      ResponsLogin: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/DataLogin" },
        },
      },
      ResponsDaftarPengguna: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { type: "array", items: { $ref: "#/components/schemas/PenggunaRingkas" } },
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "total", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          total: { type: "integer", minimum: 0 },
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/Buku" },
        },
      },
      ResponsBukuPesan: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/Buku" },
        },
      },
      ResponsDaftarAnggota: {
        type: "object",
        required: ["success", "total", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          total: { type: "integer", minimum: 0 },
          data: { type: "array", items: { $ref: "#/components/schemas/Anggota" } },
        },
      },
      ResponsAnggota: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/Anggota" },
        },
      },
      ResponsAnggotaPesan: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/Anggota" },
        },
      },
      DetailTransaksiInput: {
        type: "object",
        required: ["bukuId", "jumlah"],
        properties: {
          bukuId: { type: "integer", minimum: 1 },
          jumlah: { type: "integer", minimum: 1 },
        },
      },
      PeminjamanBaru: {
        type: "object",
        required: ["anggotaId", "tanggalJatuhTempo", "detail"],
        properties: {
          anggotaId: { type: "integer", minimum: 1 },
          tanggalPinjam: { type: "string", format: "date-time" },
          tanggalJatuhTempo: { type: "string", format: "date-time" },
          catatan: { type: "string", maxLength: 255 },
          detail: { type: "array", items: { $ref: "#/components/schemas/DetailTransaksiInput" } },
        },
      },
      PengembalianBaru: {
        type: "object",
        properties: {
          tanggalKembali: { type: "string", format: "date-time" },
          catatan: { type: "string", maxLength: 255 },
          detail: { type: "array", items: { $ref: "#/components/schemas/DetailTransaksiInput" } },
        },
      },
      DetailPeminjaman: {
        type: "object",
        required: ["id", "peminjamanId", "bukuId", "judulBuku", "isbnBuku", "jumlah", "jumlahDikembalikan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          peminjamanId: { type: "integer", minimum: 1 },
          bukuId: { type: "integer", minimum: 1 },
          judulBuku: { type: "string", minLength: 1 },
          isbnBuku: { type: "string", minLength: 10 },
          jumlah: { type: "integer", minimum: 1 },
          jumlahDikembalikan: { type: "integer", minimum: 0 },
          buku: { $ref: "#/components/schemas/Buku" },
        },
      },
      DetailPengembalian: {
        type: "object",
        required: ["id", "pengembalianId", "detailPeminjamanId", "bukuId", "jumlahDikembalikan"],
        properties: {
          id: { type: "integer", minimum: 1 },
          pengembalianId: { type: "integer", minimum: 1 },
          detailPeminjamanId: { type: "integer", minimum: 1 },
          bukuId: { type: "integer", minimum: 1 },
          jumlahDikembalikan: { type: "integer", minimum: 1 },
        },
      },
      PengembalianItem: {
        type: "object",
        required: ["id", "peminjamanId", "penggunaId", "tanggalKembali", "catatan", "createdAt", "pengguna", "detail"],
        properties: {
          id: { type: "integer", minimum: 1 },
          peminjamanId: { type: "integer", minimum: 1 },
          penggunaId: { type: "integer", minimum: 1 },
          tanggalKembali: { type: "string", format: "date-time" },
          catatan: { type: ["string", "null"] },
          createdAt: { type: "string", format: "date-time" },
          pengguna: { $ref: "#/components/schemas/PenggunaRingkas" },
          detail: { type: "array", items: { $ref: "#/components/schemas/DetailPengembalian" } },
        },
      },
      Peminjaman: {
        type: "object",
        required: [
          "id",
          "kodeTransaksi",
          "anggotaId",
          "penggunaId",
          "tanggalPinjam",
          "tanggalJatuhTempo",
          "tanggalSelesai",
          "status",
          "catatan",
          "createdAt",
          "updatedAt",
          "anggota",
          "pengguna",
          "detail",
          "pengembalian",
        ],
        properties: {
          id: { type: "integer", minimum: 1 },
          kodeTransaksi: { type: "string", minLength: 1 },
          anggotaId: { type: "integer", minimum: 1 },
          penggunaId: { type: "integer", minimum: 1 },
          tanggalPinjam: { type: "string", format: "date-time" },
          tanggalJatuhTempo: { type: "string", format: "date-time" },
          tanggalSelesai: { type: ["string", "null"] },
          status: { type: "string", enum: ["DIPINJAM", "SEBAGIAN_DIKEMBALIKAN", "SELESAI"] },
          catatan: { type: ["string", "null"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          anggota: { $ref: "#/components/schemas/Anggota" },
          pengguna: { $ref: "#/components/schemas/PenggunaRingkas" },
          detail: { type: "array", items: { $ref: "#/components/schemas/DetailPeminjaman" } },
          pengembalian: { type: "array", items: { $ref: "#/components/schemas/PengembalianItem" } },
        },
      },
      PeminjamanRingkas: {
        type: "object",
        required: ["id", "kodeTransaksi", "anggotaId", "status", "anggota"],
        properties: {
          id: { type: "integer", minimum: 1 },
          kodeTransaksi: { type: "string", minLength: 1 },
          anggotaId: { type: "integer", minimum: 1 },
          status: { type: "string", enum: ["DIPINJAM", "SEBAGIAN_DIKEMBALIKAN", "SELESAI"] },
          anggota: { $ref: "#/components/schemas/Anggota" },
        },
      },
      PengembalianRiwayat: {
        type: "object",
        required: ["id", "peminjamanId", "penggunaId", "tanggalKembali", "catatan", "createdAt", "pengguna", "peminjaman", "detail"],
        properties: {
          id: { type: "integer", minimum: 1 },
          peminjamanId: { type: "integer", minimum: 1 },
          penggunaId: { type: "integer", minimum: 1 },
          tanggalKembali: { type: "string", format: "date-time" },
          catatan: { type: ["string", "null"] },
          createdAt: { type: "string", format: "date-time" },
          pengguna: { $ref: "#/components/schemas/PenggunaRingkas" },
          peminjaman: { $ref: "#/components/schemas/PeminjamanRingkas" },
          detail: { type: "array", items: { $ref: "#/components/schemas/DetailPengembalian" } },
        },
      },
      ResponsDaftarPeminjaman: {
        type: "object",
        required: ["success", "total", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          total: { type: "integer", minimum: 0 },
          data: { type: "array", items: { $ref: "#/components/schemas/Peminjaman" } },
        },
      },
      ResponsPeminjaman: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          data: { $ref: "#/components/schemas/Peminjaman" },
        },
      },
      ResponsPeminjamanPesan: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/Peminjaman" },
        },
      },
      DataHasilPengembalian: {
        type: "object",
        required: ["pengembalian", "peminjaman"],
        properties: {
          pengembalian: { $ref: "#/components/schemas/PengembalianItem" },
          peminjaman: { $ref: "#/components/schemas/Peminjaman" },
        },
      },
      ResponsPengembalianPesan: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string", minLength: 1 },
          data: { $ref: "#/components/schemas/DataHasilPengembalian" },
        },
      },
      ResponsDaftarPengembalian: {
        type: "object",
        required: ["success", "total", "data"],
        properties: {
          success: { type: "boolean", enum: [true] },
          total: { type: "integer", minimum: 0 },
          data: { type: "array", items: { $ref: "#/components/schemas/PengembalianRiwayat" } },
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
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
              "RATE_LIMITED",
              "INTERNAL",
            ],
          },
          message: { type: "string", minLength: 1 },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", minLength: 1 },
        },
      },
    },
    responses: {
      ErrorStandar: responsError(
        "Respons error standar API dilengkapi kode error terstruktur dan requestId.",
        "VALIDATION_ERROR",
        "Data tidak valid",
        ["Rincian kesalahan validasi"],
      ),
    },
  },
};
