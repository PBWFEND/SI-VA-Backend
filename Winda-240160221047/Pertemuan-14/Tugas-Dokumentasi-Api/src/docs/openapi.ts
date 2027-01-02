/**
 * Pertemuan 14 — Dokumen OpenAPI.
 * Mendefinisikan kontrak endpoint, parameter, request, dan response API.
 */

export type ParameterDokumen = {
  name: string;
  in: "path" | "query" | "header";
  required: boolean;
  description: string;
  schema: Record<string, unknown>;
};

export type MediaTipe = {
  schema: Record<string, unknown>;
  example?: unknown;
};

export type ResponsDokumen = {
  description: string;
  content?: {
    "application/json"?: MediaTipe;
  };
};

export type OperasiDokumen = {
  tags: string[];
  summary: string;
  description: string;
  operationId: string;
  parameters?: ParameterDokumen[];
  requestBody?: {
    required: boolean;
    content: {
      "application/json": MediaTipe;
    };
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
  servers: {
    url: string;
    description: string;
  }[];
  tags: {
    name: string;
    description: string;
  }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    schemas: Record<string, Record<string, any>>;
  };
};

const responsError: ResponsDokumen = {
  description: "Terjadi kesalahan pada request",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ResponsError" },
    },
  },
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",

  info: {
    title: "API Perpustakaan",
    version: "1.0.0",
    description: "Dokumentasi REST API Perpustakaan Pertemuan 14.",
  },

  servers: [
    {
      url: "http://localhost:3014",
      description: "Server lokal",
    },
  ],

  tags: [
    {
      name: "Health",
      description: "Pemeriksaan kondisi server",
    },
    {
      name: "Buku",
      description: "Pengelolaan data buku",
    },
    {
      name: "Documentation",
      description: "Dokumentasi API",
    },
  ],

  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Memeriksa kondisi server",
        description: "Mengembalikan status server.",
        operationId: "cekHealth",
        responses: {
          "200": {
            description: "Server berjalan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsSehat" },
              },
            },
          },
          "500": responsError,
        },
      },
    },

    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil daftar buku",
        description: "Mengambil daftar buku dengan filter opsional.",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Filter berdasarkan judul buku",
            schema: { type: "string", maxLength: 100 },
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Filter stok minimum",
            schema: { type: "integer", minimum: 0 },
          },
        ],
        responses: {
          "200": {
            description: "Daftar buku berhasil diambil",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsDaftarBuku" },
              },
            },
          },
          "400": responsError,
          "500": responsError,
        },
      },

      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku",
        description: "Menyimpan data buku baru.",
        operationId: "buatBuku",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: {
                judul: "Clean Code",
                penulis: "Robert Martin",
                tahun: 2008,
                stok: 5,
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Buku berhasil ditambahkan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
              },
            },
          },
          "400": responsError,
          "409": responsError,
          "413": responsError,
          "500": responsError,
        },
      },
    },

    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail buku",
        description: "Mengambil satu buku berdasarkan ID.",
        operationId: "detailBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku yang ingin dicari",
            schema: { type: "integer", minimum: 1 },
          },
        ],
        responses: {
          "200": {
            description: "Detail buku berhasil diambil",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsBuku" },
              },
            },
          },
          "400": responsError,
          "404": responsError,
          "500": responsError,
        },
      },
    },

    "/openapi.json": {
      get: {
        tags: ["Documentation"],
        summary: "Mengambil dokumen OpenAPI",
        description: "Menampilkan kontrak API dalam format JSON.",
        operationId: "ambilOpenAPI",
        responses: {
          "200": {
            description: "Dokumen OpenAPI berhasil ditampilkan",
          },
          "500": responsError,
        },
      },
    },

    "/docs": {
      get: {
        tags: ["Documentation"],
        summary: "Melihat dokumentasi API",
        description: "Menampilkan halaman dokumentasi API.",
        operationId: "lihatDokumentasi",
        responses: {
          "200": {
            description: "Halaman dokumentasi berhasil ditampilkan",
          },
          "500": responsError,
        },
      },
    },
  },

  components: {
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "tahun", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          judul: { type: "string", maxLength: 100 },
          penulis: { type: "string", maxLength: 80 },
          tahun: { type: "integer", minimum: 0 },
          stok: { type: "integer", minimum: 0 },
        },
      },

      BukuBaru: {
        type: "object",
        required: ["judul", "penulis", "tahun", "stok"],
        properties: {
          judul: { type: "string", minLength: 1, maxLength: 100 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          tahun: { type: "integer", minimum: 0 },
          stok: { type: "integer", minimum: 0 },
        },
      },

      ResponsSehat: {
        type: "object",
        required: ["success", "message", "requestId"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          requestId: { type: "string" },
        },
        example: {
          success: true,
          message: "Server berjalan",
          requestId: "123e4567-e89b-12d3-a456-426614174000",
        },
      },

      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Buku" },
          },
          requestId: { type: "string" },
        },
      },

      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean", enum: [true] },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string" },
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
              "NOT_FOUND",
              "CONFLICT",
              "INTERNAL",
            ],
          },
          message: { type: "string" },
          details: {},
          requestId: { type: "string" },
        },
      },
    },
  },
};
