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
  summary: string;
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
  servers: { url: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    schemas: Record<string, Record<string, unknown>>;
  };
};

const responsError: ResponsDokumen = {
  description: "Terjadi kesalahan pada permintaan.",
  content: {
    "application/json": {
      schema: {
        $ref: "#/components/schemas/ResponsError",
      },
      example: {
        success: false,
        code: "INTERNAL",
        message: "Terjadi kesalahan internal server",
        requestId: "contoh-request-id",
      },
    },
  },
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",

  info: {
    title: "API Perpustakaan",
    version: "1.0.0",
    description: "Dokumentasi REST API Perpustakaan.",
  },

  servers: [
    {
      url: "http://localhost:3014",
    },
  ],

  paths: {
    "/health": {
      get: {
        summary: "Memeriksa status server",
        responses: {
          "200": {
            description: "Server berjalan normal.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsSehat",
                },
                example: {
                  success: true,
                  message: "Server berjalan",
                },
              },
            },
          },
          "500": responsError,
        },
      },
    },

    "/api/buku": {
      get: {
        summary: "Menampilkan daftar buku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Filter berdasarkan judul buku.",
            schema: {
              type: "string",
              maxLength: 100,
            },
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Filter stok minimum.",
            schema: {
              type: "integer",
              minimum: 0,
            },
          },
        ],
        responses: {
          "200": {
            description: "Daftar buku berhasil ditampilkan.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsDaftarBuku",
                },
                example: {
                  success: true,
                  data: [
                    {
                      id: 1,
                      judul: "Laskar Pelangi",
                      penulis: "Andrea Hirata",
                      penerbit: "Bentang Pustaka",
                      tahun: 2005,
                      stok: 10,
                    },
                  ],
                },
              },
            },
          },
          "400": responsError,
          "500": responsError,
        },
      },

      post: {
        summary: "Menambahkan buku baru",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/BukuBaru",
              },
              example: {
                judul: "Clean Code",
                penulis: "Robert Martin",
                penerbit: "Prentice Hall",
                tahun: 2008,
                stok: 5,
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Buku berhasil ditambahkan.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsBuku",
                },
              },
            },
          },
          "400": responsError,
          "409": responsError,
          "413": responsError,
          "429": {
            description: "Terlalu banyak permintaan dalam waktu singkat.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsError",
                },
                example: {
                  success: false,
                  code: "RATE_LIMIT_EXCEEDED",
                  message: "Terlalu banyak permintaan",
                  requestId: "contoh-request-id",
                },
              },
            },
          },
          "500": responsError,
        },
      },
    },

    "/api/buku/{id}": {
      get: {
        summary: "Menampilkan detail buku berdasarkan ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku yang ingin ditampilkan.",
            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],
        responses: {
          "200": {
            description: "Detail buku berhasil ditampilkan.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsBuku",
                },
              },
            },
          },
          "400": responsError,
          "404": responsError,
          "500": responsError,
        },
      },

      delete: {
        summary: "Menghapus buku berdasarkan ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku yang ingin dihapus.",
            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus. Tidak ada response body.",
          },
          "404": responsError,
        },
      },
    },

    "/openapi.json": {
      get: {
        summary: "Menampilkan dokumen OpenAPI dalam format JSON",
        responses: {
          "200": {
            description: "Dokumen OpenAPI berhasil ditampilkan.",
          },
          "500": responsError,
        },
      },
    },

    "/docs": {
      get: {
        summary: "Menampilkan halaman dokumentasi API",
        responses: {
          "200": {
            description: "Halaman dokumentasi berhasil ditampilkan.",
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
          id: {
            type: "integer",
            minimum: 1,
          },
          judul: {
            type: "string",
            minLength: 1,
            maxLength: 50,
          },
          penulis: {
            type: "string",
            minLength: 1,
            maxLength: 80,
          },
          penerbit: {
            type: "string",
            maxLength: 100,
          },
          tahun: {
            type: "integer",
            minimum: 0,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
        },
      },

      BukuBaru: {
        type: "object",
        required: ["judul", "penulis", "tahun", "stok"],
        properties: {
          judul: {
            type: "string",
            minLength: 1,
            maxLength: 50,
          },
          penulis: {
            type: "string",
            minLength: 1,
            maxLength: 80,
          },
          penerbit: {
            type: "string",
            maxLength: 100,
          },
          tahun: {
            type: "integer",
            minimum: 0,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
        },
      },

      ResponsSehat: {
        type: "object",
        required: ["success", "message"],
        properties: {
          success: {
            type: "boolean",
          },
          message: {
            type: "string",
          },
        },
      },

      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: {
            type: "boolean",
          },
          data: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Buku",
            },
          },
        },
      },

      ResponsBuku: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: {
            type: "boolean",
          },
          data: {
            $ref: "#/components/schemas/Buku",
          },
        },
      },

      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: {
            type: "boolean",
            const: false,
          },
          code: {
            type: "string",
          },
          message: {
            type: "string",
          },
          requestId: {
            type: "string",
          },
        },
      },
    },
  },
};
