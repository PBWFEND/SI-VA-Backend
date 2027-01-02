
/**
 * Dokumen OpenAPI untuk API Perpustakaan UAS.
 * Mendefinisikan endpoint, parameter, request, dan response API.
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
        code: "VALIDATION_ERROR",
        message: "Data yang dikirim tidak valid",
        requestId: "contoh-request-id",
      },
    },
  },
};

const parameterId: ParameterDokumen = {
  name: "id",
  in: "path",
  required: true,
  description: "ID buku yang ingin diproses.",
  schema: {
    type: "integer",
    minimum: 1,
  },
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",

  info: {
    title: "API Perpustakaan",
    version: "1.0.0",
    description:
      "REST API Perpustakaan untuk mengelola data buku menggunakan Express, TypeScript, Prisma ORM, dan SQLite.",
  },

  servers: [
    {
      url: "http://localhost:3015",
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
                  status: "ok",
                  timestamp: "2027-01-01T04:00:00.000Z",
                },
              },
            },
          },
          "500": responsError,
        },
      },
    },

    "/ready": {
      get: {
        summary: "Memeriksa kesiapan server dan database",
        responses: {
          "200": {
            description: "Server dan database siap digunakan.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsKesiapan",
                },
                example: {
                  status: "ready",
                  uptime: 120,
                  version: "1.0.0",
                  environment: "development",
                  checks: {
                    config: true,
                    storage: true,
                  },
                },
              },
            },
          },
          "503": {
            description: "Server atau database belum siap.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsKesiapan",
                },
              },
            },
          },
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
            },
          },
          {
            name: "penulis",
            in: "query",
            required: false,
            description: "Filter berdasarkan nama penulis.",
            schema: {
              type: "string",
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
                penulis: "Robert C. Martin",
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
          "500": responsError,
        },
      },
    },

    "/api/buku/{id}": {
      get: {
        summary: "Menampilkan detail buku berdasarkan ID",
        parameters: [parameterId],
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

      patch: {
        summary: "Memperbarui sebagian data buku berdasarkan ID",
        parameters: [parameterId],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/PerubahanBuku",
              },
              example: {
                judul: "Clean Code Edisi Revisi",
                stok: 8,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Data buku berhasil diperbarui.",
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
          "409": responsError,
          "500": responsError,
        },
      },

      delete: {
        summary: "Menghapus buku berdasarkan ID",
        parameters: [parameterId],
        responses: {
          "200": {
            description: "Buku berhasil dihapus.",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResponsHapus",
                },
                example: {
                  success: true,
                  message: "Buku berhasil dihapus",
                },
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
        summary: "Menampilkan dokumen OpenAPI dalam format JSON",
        responses: {
          "200": {
            description: "Dokumen OpenAPI berhasil ditampilkan.",
          },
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
            maxLength: 100,
          },
          penulis: {
            type: "string",
            minLength: 1,
          },
          tahun: {
            type: "integer",
            minimum: 1,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
        },
      },

      BukuBaru: {
        type: "object",
        additionalProperties: false,
        required: ["judul", "penulis", "tahun", "stok"],
        properties: {
          judul: {
            type: "string",
            minLength: 1,
            maxLength: 100,
          },
          penulis: {
            type: "string",
            minLength: 1,
          },
          tahun: {
            type: "integer",
            minimum: 1,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
        },
      },

      PerubahanBuku: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
          judul: {
            type: "string",
            minLength: 1,
            maxLength: 100,
          },
          penulis: {
            type: "string",
            minLength: 1,
          },
          tahun: {
            type: "integer",
            minimum: 1,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
        },
      },

      ResponsSehat: {
        type: "object",
        required: ["status", "timestamp"],
        properties: {
          status: {
            type: "string",
            const: "ok",
          },
          timestamp: {
            type: "string",
            format: "date-time",
          },
        },
      },

      ResponsKesiapan: {
        type: "object",
        required: [
          "status",
          "uptime",
          "version",
          "environment",
          "checks",
        ],
        properties: {
          status: {
            type: "string",
            enum: ["ready", "not_ready"],
          },
          uptime: {
            type: "integer",
            minimum: 0,
          },
          version: {
            type: "string",
          },
          environment: {
            type: "string",
          },
          checks: {
            type: "object",
            required: ["config", "storage"],
            properties: {
              config: {
                type: "boolean",
              },
              storage: {
                type: "boolean",
              },
            },
          },
        },
      },

      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "data"],
        properties: {
          success: {
            type: "boolean",
            const: true,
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
            const: true,
          },
          data: {
            $ref: "#/components/schemas/Buku",
          },
        },
      },

      ResponsHapus: {
        type: "object",
        required: ["success", "message"],
        properties: {
          success: {
            type: "boolean",
            const: true,
          },
          message: {
            type: "string",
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
