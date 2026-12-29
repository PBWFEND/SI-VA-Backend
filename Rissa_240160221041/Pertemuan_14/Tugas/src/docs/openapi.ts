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

const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  stok: 5,
};

const contohError = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Input tidak valid",
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
};

const skema = {
  Buku: {
    type: "object" as const,
    required: ["id", "judul", "penulis", "stok"],
    properties: {
      id: { type: "integer" as const, minimum: 1, description: "Pengenal buku dari service." },
      judul: { type: "string" as const, minLength: 1, maxLength: 100 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      penerbit: { type: "string" as const, minLength: 1, maxLength: 100, description: "Opsional." },
      stok: { type: "integer" as const, minimum: 0 },
    },
    example: contohBuku,
  },
  BukuBaru: {
    type: "object" as const,
    required: ["judul", "penulis"],
    properties: {
      judul: { type: "string" as const, minLength: 1, maxLength: 100 },
      penulis: { type: "string" as const, minLength: 1, maxLength: 80 },
      penerbit: { type: "string" as const, minLength: 1, maxLength: 100, description: "Opsional." },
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

const responsError = (deskripsi: string, contoh: Record<string, unknown>): ResponsDokumen =>
  responsJson(deskripsi, { $ref: "#/components/schemas/ResponsError" }, contoh);

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API Perpustakaan — Mini Project Kelompok",
    version: "1.0.0",
    description: "Dokumentasi OpenAPI 3.1.0 untuk tiga endpoint utama resource buku beserta skema error.",
  },
  servers: [
    { url: "http://localhost:3014", description: "Server lokal" },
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
            schema: { type: "string", maxLength: 100 },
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
          "500": responsError("Terjadi kesalahan pada server", {
            ...contohError,
            code: "INTERNAL",
            message: "Terjadi kesalahan internal server",
          }),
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
          "429": responsError("Terlalu banyak request dalam waktu singkat", {
            ...contohError,
            code: "INTERNAL",
            message: "Terlalu banyak request, silakan coba lagi nanti",
          }),
          "500": responsError("Terjadi kesalahan pada server", {
            ...contohError,
            code: "INTERNAL",
            message: "Terjadi kesalahan internal server",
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
          "400": responsError("Id bukan bilangan bulat", contohError),
          "404": responsError("Buku tidak ditemukan", {
            ...contohError,
            code: "NOT_FOUND",
            message: "Buku dengan id 999 tidak ditemukan",
          }),
          "500": responsError("Terjadi kesalahan pada server", {
            ...contohError,
            code: "INTERNAL",
            message: "Terjadi kesalahan internal server",
          }),
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus satu buku berdasarkan id",
        operationId: "hapusBuku",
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
          "204": {
            description: "Buku berhasil dihapus",
            headers: headerRequestId,
          },
          "400": responsError("Id bukan bilangan bulat", contohError),
          "404": responsError("Buku tidak ditemukan", {
            ...contohError,
            code: "NOT_FOUND",
            message: "Buku dengan id 999 tidak ditemukan",
          }),
          "500": responsError("Terjadi kesalahan pada server", {
            ...contohError,
            code: "INTERNAL",
            message: "Terjadi kesalahan internal server",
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