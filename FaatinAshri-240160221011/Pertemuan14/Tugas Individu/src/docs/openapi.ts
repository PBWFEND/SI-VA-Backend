/**
 * Pertemuan 14 — Dokumen OpenAPI 3.1 untuk API perpustakaan.
 * Tujuan: menjadi satu sumber deskripsi endpoint, parameter, request body, response,
 *         dan skema yang dipakai oleh penampil `/docs` maupun client praktikum.
 * Cara menjalankan: disajikan pada GET /openapi.json dan diimpor oleh client.
 * Contoh pengujian: test unit memeriksa bahwa contoh `Buku` sesuai dengan skemanya.
 */

import type { Skema } from "./skema.ts";

/** Parameter dapat berada pada path, query, atau header. */
export type ParameterDokumen = {
  name: string;
  in: "path" | "query" | "header";
  required?: boolean;
  description: string;
  schema: Skema;
  example?: unknown;
};

/** Media type memuat skema dan contoh untuk satu bentuk body. */
export type MediaTipe = {
  schema: Skema;
  example?: unknown;
};

/** Response memiliki deskripsi, header, dan isi menurut media type. */
export type ResponsDokumen = {
  description: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: Record<string, MediaTipe>;
};

/** Satu operasi HTTP pada sebuah path. */
export type OperasiDokumen = {
  tags: string[];
  summary: string;
  operationId: string;
  parameters?: ParameterDokumen[];
  requestBody?: { required: boolean; description: string; content: Record<string, MediaTipe> };
  responses: Record<string, ResponsDokumen>;
};

/** Bentuk dokumen OpenAPI yang dipakai pada praktikum ini. */
export type DokumenOpenAPI = {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
};

/** Setiap response membawa pengenal request yang sama dengan body `requestId`. */
const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request; nilainya sama dengan `requestId` pada body.",
    schema: { type: "string" as const, format: "uuid" },
  },
};

/**
 * Pembentuk response mengurangi pengulangan header dan media type. Skema yang
 * diteruskan memakai `$ref` sehingga perubahan pada satu komponen langsung tampil
 * di semua operasi yang memakainya.
 */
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

/** Contoh buku dipakai ulang agar skema, client, dan test membayangkan data yang sama. */
const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  stok: 5,
};

/** Contoh error mengikuti bentuk yang dihasilkan error handler terpusat. */
const contohError = {
  success: false,
  code: "INTERNAL",
  message: "Data tidak valid",
  details: ["judul wajib diisi"],
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
};

/**
 * Skema di bawah ini sengaja dibuat dekat dengan validasi dan controller. Jika
 * nama field diubah pada kode, dokumentasi dan test contoh akan ikut menunjukkan
 * ketidaksesuaian tersebut.
 */
const skema = {
  Buku: {
    type: "object" as const,
    required: ["id", "judul", "penulis", "stok"],
    properties: {
      id: { type: "integer" as const, minimum: 1, description: "Pengenal buku dari service." },
      judul: { type: "string" as const, minLength: 1, maxLength: 50 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      penerbit: { type: "string" as const, minLength: 1, maxLength: 50, description: "Opsional; nama penerbit buku." },
      stok: { type: "integer" as const, minimum: 0 },
    },
    example: contohBuku,
  },
  BukuBaru: {
    type: "object" as const,
    required: ["judul", "penulis"],
    properties: {
      judul: { type: "string" as const, minLength: 1, maxLength: 50 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      stok: { type: "integer" as const, minimum: 0, description: "Opsional; nilai awalnya nol." },
    },
    example: { judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall", stok: 5 },
  },
  ResponsSehat: {
    type: "object" as const,
    required: ["success", "data", "requestId"],
    properties: {
      success: { type: "boolean" as const },
      data: {
        type: "object" as const,
        required: ["status"],
        properties: { status: { type: "string" as const, example: "up" } },
      },
      requestId: { type: "string" as const, format: "uuid" },
    },
    example: { success: true, data: { status: "up" }, requestId: contohError.requestId },
  },
  ResponsDaftarBuku: {
    type: "object" as const,
    required: ["success", "message", "data", "requestId"],
    properties: {
      success: { type: "boolean" as const },
      message: { type: "string" as const },
      data: { type: "array" as const, items: { $ref: "#/components/schemas/Buku" } },
      requestId: { type: "string" as const, format: "uuid" },
    },
    example: { success: true, message: "Daftar buku", data: [contohBuku], requestId: contohError.requestId },
  },
  ResponsBuku: {
    type: "object" as const,
    required: ["success", "message", "data", "requestId"],
    properties: {
      success: { type: "boolean" as const },
      message: { type: "string" as const },
      data: { $ref: "#/components/schemas/Buku" },
      requestId: { type: "string" as const, format: "uuid" },
    },
    example: { success: true, message: "Detail buku", data: contohBuku, requestId: contohError.requestId },
  },
  ResponsError: {
    type: "object" as const,
    required: ["success", "code", "message", "requestId"],
    properties: {
      success: { type: "boolean" as const },
      code: {
        type: "string" as const,
        enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"],
      },
      message: { type: "string" as const },
      details: { type: "array" as const, items: { type: "string" as const } },
      requestId: { type: "string" as const, format: "uuid" },
    },
    example: contohError,
  },
};

/** Response error dipakai ulang oleh beberapa operasi. */
const responsError = (deskripsi: string, contoh: Record<string, unknown>): ResponsDokumen =>
  responsJson(deskripsi, { $ref: "#/components/schemas/ResponsError" }, contoh);

/** Lokasi dan identitas dokumen ditetapkan di sini, bukan pada penampil. */
export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Perpustakaan — Praktikum Pertemuan 14",
    version: "1.0.0",
    description: "Kontrak endpoint buku yang dipakai untuk demonstrasi dokumentasi dan integrasi client.",
  },
  servers: [
    { url: "http://localhost:3014", description: "Server demonstrasi pada lingkungan lokal" },
  ],
  tags: [
    { name: "Kesehatan", description: "Pemeriksaan kesiapan aplikasi" },
    { name: "Buku", description: "Pengelolaan resource buku" },
    { name: "Dokumentasi", description: "Dokumen OpenAPI dan penampilnya" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa apakah aplikasi siap melayani request",
        operationId: "periksaKesehatan",
        responses: {
          "200": responsJson("Aplikasi berjalan", { $ref: "#/components/schemas/ResponsSehat" }),
        },
      },
    },
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan daftar buku dengan filter opsional",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Frasa judul yang dicari tanpa membedakan huruf besar dan kecil.",
            schema: { type: "string", maxLength: 50 },
            example: "clean",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimum berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: String.raw`^\d+$` },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson("Daftar buku berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsDaftarBuku",
          }),
          "400": responsError("Parameter filter tidak valid", contohError),
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Membuat buku baru",
        operationId: "buatBuku",
        requestBody: {
          required: true,
          description: "Judul dan penulis wajib diisi; penerbit dan stok bersifat opsional.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: { judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall", stok: 5 },
            },
          },
        },
        responses: {
          "201": responsJson("Buku berhasil dibuat", { $ref: "#/components/schemas/ResponsBuku" }),
          "400": responsError("Body tidak valid", contohError),
          "409": responsError("Judul dan penulis sudah ada", {
            ...contohError,
            code: "CONFLICT",
            message: "Buku dengan judul dan penulis tersebut sudah ada",
          }),
          "429": {
            description: "Terlalu banyak request; contoh pembatasan laju request yang belum diimplementasikan.",
          },
        },
      },
    },
    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan detail satu buku",
        operationId: "detailBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Pengenal buku berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "200": responsJson("Detail buku berhasil ditampilkan", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": responsError("Id bukan bilangan bulat", contohError),
          "404": responsError("Buku tidak ditemukan", {
            ...contohError,
            code: "NOT_FOUND",
            message: "Buku dengan id 999 tidak ditemukan",
          }),
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus satu buku",
        operationId: "hapusBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Pengenal buku yang akan dihapus.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus. Tidak ada isi response.",
          },
          "404": responsError("Buku tidak ditemukan", {
            ...contohError,
            code: "NOT_FOUND",
            message: "Buku dengan id 999 tidak ditemukan",
          }),
        },
      },
    },
    "/openapi.json": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Menyajikan dokumen OpenAPI dalam bentuk JSON",
        operationId: "bacaDokumenOpenAPI",
        responses: {
          "200": {
            description: "Dokumen OpenAPI 3.1",
            headers: headerRequestId,
            content: { "application/json": { schema: { type: "object" } } },
          },
        },
      },
    },
    "/docs": {
      get: {
        tags: ["Dokumentasi"],
        summary: "Menampilkan daftar endpoint yang dibaca dari dokumen OpenAPI",
        operationId: "bacaPenampilDokumentasi",
        responses: {
          "200": {
            description: "Halaman HTML yang dibentuk dari dokumen OpenAPI",
            headers: headerRequestId,
            content: { "text/html": { schema: { type: "string" } } },
          },
        },
      },
    },
  },
  components: {
    schemas: skema,
    responses: {
      ValidasiGagal: responsError("Masukan tidak valid", contohError),
      TidakDitemukan: responsError("Resource tidak ditemukan", {
        ...contohError,
        code: "NOT_FOUND",
      }),
      Bentrok: responsError("Data sudah ada", { ...contohError, code: "CONFLICT" }),
    },
  },
};
