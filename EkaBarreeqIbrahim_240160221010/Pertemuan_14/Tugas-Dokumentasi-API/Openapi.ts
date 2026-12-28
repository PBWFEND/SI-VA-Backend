/**
 * Pertemuan 14 — Dokumen OpenAPI 3.1.0 E-Warung Kampus
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import type { Skema } from "./skema.ts";

export type ParameterDokumen = {
  name: string;
  in: "path" | "query";
  required: boolean;
  description: string;
  schema: Skema;
  example?: string;
};

export type ResponsDokumen = {
  description: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: {
    "application/json": {
      schema: Skema;
      example?: unknown;
    };
  };
};

export type OperasiDokumen = {
  tags: string[];
  summary: string;
  operationId: string;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: {
      "application/json": {
        schema: Skema;
        example?: unknown;
      };
    };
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
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
};

const headerRequestId = {
  "X-Request-Id": {
    description: "Pengenal unik request (UUID) yang sama dengan field requestId pada body.",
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

const contohMenu = {
  id: 1,
  nama: "Nasi Goreng",
  kategori: "Makanan",
  harga: 15000,
  stok: 20,
  deskripsi: "Nasi goreng spesial kantin kampus",
};

const contohRequestId = "550e8400-e29b-41d4-a716-446655440000";

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "API E-Warung Kampus — Eka Barreeq Ibrahim",
    version: "1.0.0",
    description:
      "Kontrak REST API E-Warung Kampus (NIM: 240160221010, Kelas: SI-VA) dengan dokumentasi OpenAPI 3.1.",
  },
  servers: [{ url: "http://localhost:3014", description: "Server lokal Pertemuan 14" }],
  tags: [
    { name: "Kesehatan", description: "Status layanan API." },
    { name: "Menu", description: "Pengelolaan katalog menu E-Warung Kampus." },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Memeriksa status layanan",
        operationId: "cekKesehatan",
        responses: {
          "200": responsJson("Layanan berjalan normal", { $ref: "#/components/schemas/ResponsHealth" }, {
            success: true,
            data: { status: "up" },
            requestId: contohRequestId,
          }),
        },
      },
    },
    "/api/menu": {
      get: {
        tags: ["Menu"],
        summary: "Menampilkan daftar menu",
        operationId: "daftarMenu",
        parameters: [
          {
            name: "nama",
            in: "query",
            required: false,
            description: "Kata kunci pencarian nama menu (case-insensitive).",
            schema: { type: "string", maxLength: 100 },
            example: "nasi",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimum berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson("Daftar menu berhasil ditampilkan", { $ref: "#/components/schemas/ResponsDaftarMenu" }, {
            success: true,
            message: "Daftar menu berhasil ditampilkan",
            data: [contohMenu],
            requestId: contohRequestId,
          }),
          "400": responsJson("Parameter query tidak valid", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: ["minStok harus berupa bilangan bulat non-negatif"],
            requestId: contohRequestId,
          }),
        },
      },
      post: {
        tags: ["Menu"],
        summary: "Menambahkan menu baru",
        operationId: "tambahMenu",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MenuBaru" },
              example: {
                nama: "Nasi Goreng",
                kategori: "Makanan",
                harga: 15000,
                stok: 20,
                deskripsi: "Nasi goreng spesial kantin kampus",
              },
            },
          },
        },
        responses: {
          "201": responsJson("Menu berhasil dibuat", { $ref: "#/components/schemas/ResponsMenu" }, {
            success: true,
            message: "Menu dibuat",
            data: contohMenu,
            requestId: contohRequestId,
          }),
          "400": responsJson("Body request tidak valid", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: ["nama wajib diisi"],
            requestId: contohRequestId,
          }),
          "409": responsJson("Menu dengan nama dan kategori yang sama sudah ada", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "CONFLICT",
            message: "Menu dengan nama dan kategori tersebut sudah ada",
            requestId: contohRequestId,
          }),
          "429": responsJson("Terlalu banyak permintaan (rate limit)", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "INTERNAL",
            message: "Terlalu banyak permintaan, coba lagi nanti",
            requestId: contohRequestId,
          }),
        },
      },
    },
    "/api/menu/{id}": {
      get: {
        tags: ["Menu"],
        summary: "Menampilkan detail menu",
        operationId: "detailMenu",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID menu berupa bilangan bulat positif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "200": responsJson("Detail menu berhasil ditampilkan", { $ref: "#/components/schemas/ResponsMenu" }, {
            success: true,
            message: "Detail menu berhasil ditampilkan",
            data: contohMenu,
            requestId: contohRequestId,
          }),
          "400": responsJson("Parameter id tidak valid", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: ["id harus berupa bilangan bulat positif"],
            requestId: contohRequestId,
          }),
          "404": responsJson("Menu tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "NOT_FOUND",
            message: "Menu dengan id 999 tidak ditemukan",
            requestId: contohRequestId,
          }),
        },
      },
      delete: {
        tags: ["Menu"],
        summary: "Menghapus menu",
        operationId: "hapusMenu",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID menu yang akan dihapus.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "204": { description: "Menu berhasil dihapus tanpa body response", headers: headerRequestId },
          "404": responsJson("Menu tidak ditemukan", { $ref: "#/components/schemas/ResponsError" }, {
            success: false,
            code: "NOT_FOUND",
            message: "Menu dengan id 999 tidak ditemukan",
            requestId: contohRequestId,
          }),
        },
      },
    },
  },
  components: {
    schemas: {
      MenuBaru: {
        type: "object",
        required: ["nama", "kategori", "harga"],
        properties: {
          nama: { type: "string", minLength: 1, maxLength: 100 },
          kategori: { type: "string", minLength: 1, maxLength: 80 },
          harga: { type: "integer", minimum: 1 },
          stok: { type: "integer", minimum: 0, description: "Opsional; nilai awalnya nol." },
          deskripsi: { type: "string", maxLength: 200, description: "Opsional; keterangan singkat menu." },
        },
        example: {
          nama: "Nasi Goreng",
          kategori: "Makanan",
          harga: 15000,
          stok: 20,
          deskripsi: "Nasi goreng spesial kantin kampus",
        },
      },
      Menu: {
        type: "object",
        required: ["id", "nama", "kategori", "harga", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          nama: { type: "string", minLength: 1, maxLength: 100 },
          kategori: { type: "string", minLength: 1, maxLength: 80 },
          harga: { type: "integer", minimum: 1 },
          stok: { type: "integer", minimum: 0 },
          deskripsi: { type: "string", maxLength: 200 },
        },
        example: contohMenu,
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          data: {
            type: "object",
            required: ["status"],
            properties: { status: { type: "string" } },
          },
          requestId: { type: "string", format: "uuid" },
        },
        example: { success: true, data: { status: "up" }, requestId: contohRequestId },
      },
      ResponsMenu: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Menu" },
          requestId: { type: "string", format: "uuid" },
        },
        example: { success: true, message: "Menu dibuat", data: contohMenu, requestId: contohRequestId },
      },
      ResponsDaftarMenu: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Menu" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Daftar menu berhasil ditampilkan",
          data: [contohMenu],
          requestId: contohRequestId,
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          code: { type: "string", enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"] },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Data tidak valid",
          details: ["nama wajib diisi"],
          requestId: contohRequestId,
        },
      },
    },
    responses: {},
  },
};