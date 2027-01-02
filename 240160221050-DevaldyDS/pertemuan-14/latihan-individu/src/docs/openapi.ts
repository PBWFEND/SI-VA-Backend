import type { DokumenOpenAPI } from "./skema.js";

const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  tahun: 2008,
  stok: 5,
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "Latihan Individu — REST API Buku",
    version: "1.0.0",
    description: "Dokumentasi kontrak OpenAPI 3.1 untuk latihan individu Pertemuan 14.",
  },
  servers: [{ url: "http://localhost:3009", description: "Server latihan lokal" }],
  paths: {
    "/health": {
      get: {
        tags: ["Kesehatan"],
        summary: "Cek status server",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Server aktif",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsHealth" },
                example: { success: true, message: "OK", requestId: "req-1" },
              },
            },
          },
        },
      },
    },
    "/buku": {
      get: {
        tags: ["Buku"],
        summary: "Ambil daftar buku",
        operationId: "getDaftarBuku",
        responses: {
          "200": {
            description: "Daftar buku",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarBuku" },
                example: { success: true, message: "OK", data: [contohBuku], requestId: "req-1" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Tambah buku baru",
        operationId: "postBuku",
        responses: {
          "201": {
            description: "Buku dibuat",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
                example: { success: true, message: "Dibuat", data: contohBuku, requestId: "req-1" },
              },
            },
          },
          "400": { $ref: "#/components/responses/ErrorResponse" },
          "409": { $ref: "#/components/responses/ErrorResponse" },
        },
      },
    },
    "/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Detail buku",
        operationId: "getDetailBuku",
        responses: {
          "200": {
            description: "Detail buku",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
              },
            },
          },
          "400": { $ref: "#/components/responses/ErrorResponse" },
          "404": { $ref: "#/components/responses/ErrorResponse" },
        },
      },
      patch: {
        tags: ["Buku"],
        summary: "Perbarui buku",
        operationId: "patchBuku",
        responses: {
          "200": {
            description: "Buku diperbarui",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
              },
            },
          },
          "400": { $ref: "#/components/responses/ErrorResponse" },
          "404": { $ref: "#/components/responses/ErrorResponse" },
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Hapus buku",
        operationId: "deleteBuku",
        responses: {
          "204": { description: "Terhapus tanpa body" },
          "400": { $ref: "#/components/responses/ErrorResponse" },
          "404": { $ref: "#/components/responses/ErrorResponse" },
        },
      },
    },
  },
  components: {
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "tahun", "stok"],
        additionalProperties: false,
        properties: {
          id: { type: "integer", minimum: 1 },
          judul: { type: "string", minLength: 3 },
          penulis: { type: "string", minLength: 3 },
          tahun: { type: "integer", minimum: 1000 },
          stok: { type: "integer", minimum: 0 },
        },
        example: contohBuku,
      },
      ResponsHealth: {
        type: "object",
        required: ["success", "message", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          requestId: { type: "string" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string" },
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
          requestId: { type: "string" },
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        additionalProperties: false,
        properties: {
          success: { type: "boolean", enum: [false] },
          code: { type: "string" },
          message: { type: "string" },
          requestId: { type: "string" },
        },
      },
    },
    responses: {
      ErrorResponse: {
        description: "Format error standar",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ResponsError" },
          },
        },
      },
    },
  },
};
