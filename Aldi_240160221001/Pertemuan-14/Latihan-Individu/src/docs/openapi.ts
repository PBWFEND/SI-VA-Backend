import type { DaftarSkema, Skema } from "./skema.ts";

export interface ParameterDokumen {
  name: string;
  in: "query" | "path" | "header";
  required?: boolean;
  description: string;
  schema: Skema;
}

export interface ResponsDokumen {
  description: string;
  content?: Record<string, { schema: Skema; example?: unknown }>;
}

export interface OperasiDokumen {
  operationId: string;
  tags: string[];
  summary: string;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: Record<string, { schema: Skema; example?: unknown }>;
  };
  responses: Record<string, ResponsDokumen>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: Array<{ url: string; description: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: { schemas: DaftarSkema };
}

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "Latihan Individu P14 — API Buku",
    version: "1.0.0",
    description:
      "Dokumen OpenAPI 3.1.0 terisolasi untuk 6 latihan individu Pertemuan 14 (domain Buku). " +
      "Catatan: status 429 pada POST /api/buku dan endpoint DELETE /api/buku/{id} dicantumkan sesuai instruksi latihan, " +
      "belum diimplementasikan pada server latihan.",
  },
  servers: [{ url: "http://localhost:3014", description: "Server latihan lokal" }],
  tags: [
    { name: "Sistem", description: "Pemeriksaan kesehatan layanan" },
    { name: "Buku", description: "Operasi katalog buku latihan" },
  ],
  paths: {
    "/health": {
      get: {
        operationId: "getHealth",
        tags: ["Sistem"],
        summary: "Memeriksa status layanan",
        responses: {
          "200": {
            description: "Layanan sehat",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsSehat" } } },
          },
        },
      },
    },
    "/api/buku": {
      get: {
        operationId: "listBuku",
        tags: ["Buku"],
        summary: "Mengambil daftar buku",
        parameters: [
          {
            name: "judul",
            in: "query",
            description: "Filter judul (case-insensitive)",
            schema: { type: "string", maxLength: 100 },
          },
          {
            name: "minStok",
            in: "query",
            description: "Batas minimum stok (string angka)",
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Daftar buku",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsDaftarBuku" } } },
          },
          "400": {
            description: "Query tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
      post: {
        operationId: "createBuku",
        tags: ["Buku"],
        summary: "Menambahkan buku baru",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              // Latihan 1: contoh menyertakan field opsional penerbit
              example: {
                judul: "Clean Code",
                penulis: "Robert Martin",
                stok: 5,
                penerbit: "Prentice Hall",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Buku berhasil dibuat",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsBuku" } } },
          },
          "400": {
            description: "Validasi gagal",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
          "409": {
            description: "Buku duplikat",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
          // Latihan 2: contoh status 429 sebagai kontrak pembatasan laju (belum diterapkan server latihan)
          "429": {
            description: "Terlalu banyak request (contoh kontrak pembatasan laju; belum diimplementasikan di server latihan)",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
    },
    "/api/buku/{id}": {
      get: {
        operationId: "getBukuById",
        tags: ["Buku"],
        summary: "Mengambil detail buku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku",
            schema: { type: "integer", minimum: 1 },
          },
        ],
        responses: {
          "200": {
            description: "Detail buku",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsBuku" } } },
          },
          "400": {
            description: "ID tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
          "404": {
            description: "Buku tidak ditemukan",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
      // Latihan 6: dokumentasi DELETE /api/buku/{id} tanpa implementasi endpoint pada server latihan
      delete: {
        operationId: "deleteBukuById",
        tags: ["Buku"],
        summary: "Menghapus buku (contoh dokumentasi saja; belum diimplementasikan di server latihan)",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku",
            schema: { type: "integer", minimum: 1 },
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus tanpa body",
          },
          "404": {
            description: "Buku tidak ditemukan",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      BukuBaru: {
        type: "object",
        required: ["judul", "penulis"],
        properties: {
          // Latihan 4: maxLength sengaja diubah menjadi 50 (berbeda dari validasi backend 100)
          judul: { type: "string", minLength: 1, maxLength: 50 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          stok: { type: "integer", minimum: 0 },
          // Latihan 1: field opsional penerbit
          penerbit: { type: "string", maxLength: 80 },
        },
        example: {
          judul: "Clean Code",
          penulis: "Robert Martin",
          stok: 5,
          penerbit: "Prentice Hall",
        },
      },
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          judul: { type: "string", minLength: 1, maxLength: 50 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          stok: { type: "integer", minimum: 0 },
          penerbit: { type: "string", maxLength: 80 },
        },
        example: {
          id: 1,
          judul: "Clean Code",
          penulis: "Robert Martin",
          stok: 5,
          penerbit: "Prentice Hall",
        },
      },
      ResponsSehat: {
        type: "object",
        required: ["success", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          requestId: { type: "string" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
          requestId: { type: "string" },
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean", enum: [false] },
          code: { type: "string", enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"] },
          message: { type: "string" },
          details: {},
          requestId: { type: "string" },
        },
        // Latihan 3: contoh diubah menjadi kode INTERNAL
        example: {
          success: false,
          code: "INTERNAL",
          message: "Terjadi kesalahan pada server",
          requestId: "00000000-0000-0000-0000-000000000000",
        },
      },
    },
  },
};
