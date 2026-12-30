/**
 * Pertemuan 14 — Spesifikasi OpenAPI 3.1 dengan components.schemas & $ref.
 * Termasuk field opsional `penerbit` (Latihan §19.1), status 429 (Latihan §19.2),
 * dan endpoint DELETE /api/buku/{id} (Latihan §19.6).
 */

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "API Manajemen Buku — SI-VA-Backend P14",
    version: "1.0.0",
    description: "Kontrak API untuk dokumentasi dan demo integrasi client (Faishal Rizky Fadhilah — 240160221013).",
  },
  servers: [{ url: "http://localhost:3014", description: "Server Lokal P14" }],
  tags: [{ name: "Buku", description: "Operasi pengelolaan data buku" }],
  paths: {
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil daftar buku",
        parameters: [
          { name: "judul", in: "query", required: false, schema: { type: "string" }, description: "Filter judul case-insensitive" },
        ],
        responses: {
          "200": {
            description: "Daftar buku berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["success", "total", "data"],
                  properties: {
                    success: { type: "boolean" },
                    total: { type: "integer" },
                    data: { type: "array", items: { $ref: "#/components/schemas/Buku" } },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/BukuBaru" } },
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
            description: "Judul buku sudah terdaftar",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
          "429": {
            description: "Terlalu banyak permintaan (dokumentasi pembatasan laju — Latihan §19.2)",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
    },
    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail buku berdasarkan ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        responses: {
          "200": {
            description: "Detail buku",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsBuku" } } },
          },
          "404": {
            description: "Buku tidak ditemukan",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ResponsError" } } },
          },
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus buku berdasarkan ID (Latihan §19.6)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        responses: {
          "204": { description: "Buku berhasil dihapus" },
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
        required: ["judul", "penulis", "stok"],
        properties: {
          judul: { type: "string", minLength: 3, maxLength: 100 },
          penulis: { type: "string", minLength: 2 },
          stok: { type: "integer", minimum: 0 },
          penerbit: { type: "string", minLength: 2, description: "Opsional (Latihan §19.1)" },
        },
      },
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "stok"],
        properties: {
          id: { type: "integer" },
          judul: { type: "string" },
          penulis: { type: "string" },
          stok: { type: "integer" },
          penerbit: { type: "string" },
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: { type: "boolean" },
          data: { $ref: "#/components/schemas/Buku" },
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          code: { type: "string", example: "VALIDATION_ERROR" },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string" },
        },
      },
    },
  },
};
