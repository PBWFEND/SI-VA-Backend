/**
 * Latihan Individu Pertemuan 14 — Dokumen OpenAPI 3.1 untuk API Perpustakaan.
 * Memuat pengerjaan Latihan 1 (field opsional `penerbit`), Latihan 2 (status 429 pada POST /api/buku),
 * Latihan 3 (contoh ResponsError kode `INTERNAL`), Latihan 4 (`maxLength` judul = 50),
 * dan Latihan 6 (dokumentasi `DELETE /api/buku/{id}` status 204 & 404).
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
  operationId: string;
  parameters?: ParameterDokumen[];
  requestBody?: { required: boolean; description: string; content: Record<string, MediaTipe> };
  responses: Record<string, ResponsDokumen>;
};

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

const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request; nilainya sama dengan `requestId` pada body.",
    schema: { type: "string" as const, format: "uuid" },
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

/** Latihan 1: menambahkan contoh field opsional `penerbit`. */
const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  stok: 5,
  penerbit: "Prentice Hall",
};

const contohErrorValidasi = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Data tidak valid",
  details: ["judul wajib diisi"],
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
};

/** Latihan 3: contoh ResponsError memakai kode `INTERNAL`. */
const contohErrorInternal = {
  success: false,
  code: "INTERNAL",
  message: "Terjadi kesalahan pada server",
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
};

const skema = {
  Buku: {
    type: "object" as const,
    required: ["id", "judul", "penulis", "stok"],
    properties: {
      id: { type: "integer" as const, minimum: 1, description: "Pengenal buku dari service." },
      /** Latihan 4: batas maxLength judul pada dokumen diubah menjadi 50. */
      judul: { type: "string" as const, minLength: 1, maxLength: 50 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      stok: { type: "integer" as const, minimum: 0 },
      /** Latihan 1: field opsional `penerbit`. */
      penerbit: { type: "string" as const, minLength: 1, maxLength: 80, description: "Opsional; nama penerbit buku." },
    },
    example: contohBuku,
  },
  BukuBaru: {
    type: "object" as const,
    required: ["judul", "penulis"],
    properties: {
      /** Latihan 4: batas maxLength judul pada dokumen diubah menjadi 50. */
      judul: { type: "string" as const, minLength: 1, maxLength: 50 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      stok: { type: "integer" as const, minimum: 0, description: "Opsional; nilai awalnya nol." },
      /** Latihan 1: field opsional `penerbit`. */
      penerbit: { type: "string" as const, minLength: 1, maxLength: 80, description: "Opsional; nama penerbit buku." },
    },
    example: { judul: "Clean Code", penulis: "Robert Martin", stok: 5, penerbit: "Prentice Hall" },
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
    example: { success: true, data: { status: "up" }, requestId: contohErrorValidasi.requestId },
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
    example: { success: true, message: "Daftar buku", data: [contohBuku], requestId: contohErrorValidasi.requestId },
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
    example: { success: true, message: "Detail buku", data: contohBuku, requestId: contohErrorValidasi.requestId },
  },
  ResponsError: {
    type: "object" as const,
    required: ["success", "code", "message", "requestId"],
    properties: {
      success: { type: "boolean" as const },
      code: {
        type: "string" as const,
        enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "RATE_LIMITED", "INTERNAL"],
      },
      message: { type: "string" as const },
      details: { type: "array" as const, items: { type: "string" as const } },
      requestId: { type: "string" as const, format: "uuid" },
    },
    example: contohErrorInternal,
  },
};

const responsError = (deskripsi: string, contoh: Record<string, unknown>): ResponsDokumen =>
  responsJson(deskripsi, { $ref: "#/components/schemas/ResponsError" }, contoh);

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Perpustakaan — Latihan Individu Pertemuan 14",
    version: "1.0.0",
    description: "Kontrak endpoint buku berdasarkan referensi resmi dosen dengan penyelesaian Latihan 1–6.",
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
          "400": responsError("Parameter filter tidak valid", contohErrorValidasi),
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Membuat buku baru",
        operationId: "buatBuku",
        requestBody: {
          required: true,
          description: "Judul dan penulis wajib diisi; stok serta penerbit bersifat opsional.",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: { judul: "Clean Code", penulis: "Robert Martin", stok: 5, penerbit: "Prentice Hall" },
            },
          },
        },
        responses: {
          "201": responsJson("Buku berhasil dibuat", { $ref: "#/components/schemas/ResponsBuku" }),
          "400": responsError("Body tidak valid", contohErrorValidasi),
          "409": responsError("Judul dan penulis sudah ada", {
            ...contohErrorValidasi,
            code: "CONFLICT",
            message: "Buku dengan judul dan penulis tersebut sudah ada",
          }),
          /** Latihan 2: contoh dokumentasi pembatasan laju request status 429. */
          "429": responsError("Terlalu banyak request pembuatan buku dalam rentang waktu singkat", {
            ...contohErrorValidasi,
            code: "RATE_LIMITED",
            message: "Batas laju request terlampaui, coba lagi beberapa saat",
            details: ["Maksimal 10 permintaan per menit"],
          }),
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
          "400": responsError("Id bukan bilangan bulat", contohErrorValidasi),
          "404": responsError("Buku tidak ditemukan", {
            ...contohErrorValidasi,
            code: "NOT_FOUND",
            message: "Buku dengan id 999 tidak ditemukan",
          }),
        },
      },
      /** Latihan 6: dokumentasi DELETE /api/buku/{id} dengan status 204 dan 404. */
      delete: {
        tags: ["Buku"],
        summary: "Menghapus satu buku berdasarkan id",
        operationId: "hapusBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Pengenal buku yang ingin dihapus berupa bilangan bulat positif.",
            schema: { type: "integer", minimum: 1 },
            example: 1,
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus; server mengembalikan response kosong tanpa body JSON.",
            headers: headerRequestId,
          },
          "404": responsError("Buku dengan id tersebut tidak ditemukan untuk dihapus", {
            ...contohErrorValidasi,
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
      ValidasiGagal: responsError("Masukan tidak valid", contohErrorValidasi),
      TidakDitemukan: responsError("Resource tidak ditemukan", {
        ...contohErrorValidasi,
        code: "NOT_FOUND",
      }),
      Bentrok: responsError("Data sudah ada", { ...contohErrorValidasi, code: "CONFLICT" }),
    },
  },
};
