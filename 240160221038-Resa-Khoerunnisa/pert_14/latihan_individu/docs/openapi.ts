
export const openapi = {
  openapi: "3.1.0",

  info: {
    title: "Sistem Informasi Manajemen Baloh Kopi Adhikari API",
    version: "1.0.0",
    description:
      "Dokumentasi REST API untuk pengelolaan menu Baloh Kopi Adhikari.",
  },

  servers: [
    {
      url: "http://localhost:3008",
      description: "Server lokal Baloh Kopi Adhikari",
    },
  ],

  tags: [
    {
      name: "Menu",
      description: "Pengelolaan data menu kopi dan non-kopi",
    },
  ],

  paths: {
    "/menu": {
      get: {
        tags: ["Menu"],
        summary: "Mengambil semua menu",
        parameters: [
          {
            name: "nama",
            in: "query",
            required: false,
            schema: {
              type: "string",
            },
            description: "Kata kunci pencarian nama menu",
          },
        ],
        responses: {
          "200": {
            description: "Daftar menu berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/MenuListResponse",
                },
              },
            },
          },
          "500": {
            $ref: "#/components/responses/InternalServerError",
          },
        },
      },

      post: {
        tags: ["Menu"],
        summary: "Menambahkan menu baru",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/MenuInput",
              },
              example: {
                nama: "Kopi Susu Gula Aren",
                kategori: "Kopi",
                harga: 18000,
                stok: 20,
                tersedia: true,
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Menu berhasil ditambahkan",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/MenuResponse",
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "409": {
            $ref: "#/components/responses/Conflict",
          },
                  "429": {
          description: "Terlalu banyak permintaan",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: {
                    type: "boolean",
                    example: false,
                  },
                  message: {
                    type: "string",
                    example: "Terlalu banyak permintaan",
                  },
                },
                required: ["success", "message"],
                example: {
                  success: false,
                  message: "Terlalu banyak permintaan",
                },
              },
            },
          },
        },
          "500": {
            $ref: "#/components/responses/InternalServerError",
          },
        },
      },
    },

    "/menu/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "integer",
            minimum: 1,
          },
          description: "ID menu",
        },
      ],

      get: {
        tags: ["Menu"],
        summary: "Mengambil menu berdasarkan ID",
        responses: {
          "200": {
            description: "Menu berhasil ditemukan",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/MenuResponse",
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "500": {
            $ref: "#/components/responses/InternalServerError",
          },
        },
      },

      patch: {
        tags: ["Menu"],
        summary: "Memperbarui data menu",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/MenuUpdate",
              },
              example: {
                harga: 20000,
                stok: 15,
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Menu berhasil diperbarui",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/MenuResponse",
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "500": {
            $ref: "#/components/responses/InternalServerError",
          },
        },
      },

      delete: {
        tags: ["Menu"],
        summary: "Menghapus menu",
        responses: {
          "204": {
            description: "Menu berhasil dihapus",
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "500": {
            $ref: "#/components/responses/InternalServerError",
          },
        },
      },
    },
  },

  components: {
    schemas: {
      Menu: {
        type: "object",
        properties: { deskripsi: {
         example: {
          nama: "Kopi Susu Gula Aren",
          kategori: "Kopi",
          harga: 18000,
          stok: 20,
          tersedia: true,
          deskripsi: "Kopi susu dengan gula aren pilihan",
        },
        },
          id: {
            type: "integer",
            example: 1,
          },
          nama: {
            type: "string",
            minLength: 3,
            maxLength: 50,
            example: "Kopi Susu Gula Aren",
          },
          kategori: {
            type: "string",
            example: "Kopi",
          },
          harga: {
            type: "integer",
            minimum: 1,
            example: 18000,
          },
          stok: {
            type: "integer",
            minimum: 0,
            example: 20,
          },
          tersedia: {
            type: "boolean",
            example: true,
          },
        },
        required: [
          "id",
          "nama",
          "kategori",
          "harga",
          "stok",
          "tersedia",
        ],
      },

      MenuInput: {
        type: "object",
        properties: { deskripsi: {
          type: "string",
          maxLength: 255,
          example: "Kopi susu dengan gula aren pilihan",
        },
          nama: {
            type: "string",
            minLength: 3,
            maxLength: 50,
          },
          kategori: {
            type: "string",
            minLength: 1,
          },
          harga: {
            type: "integer",
            minimum: 1,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
          tersedia: {
            type: "boolean",
          },
        },
        required: ["nama", "kategori", "harga", "stok"],
      },

      MenuUpdate: {
        type: "object",
        properties: { deskripsi: {
          type: "string",
          maxLength: 255,
          example: "Kopi susu dengan gula aren pilihan",
        },
          nama: {
            type: "string",
            minLength: 3,
            maxLength: 50,
          },
          kategori: {
            type: "string",
            minLength: 1,
          },
          harga: {
            type: "integer",
            minimum: 1,
          },
          stok: {
            type: "integer",
            minimum: 0,
          },
          tersedia: {
            type: "boolean",
          },
        },
        minProperties: 1,
      },

      MenuResponse: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
          message: {
            type: "string",
          },
          data: {
            $ref: "#/components/schemas/Menu",
          },
        },
        required: ["success", "message", "data"],
      },

      MenuListResponse: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
          message: {
            type: "string",
            example: "Daftar menu berhasil diambil",
          },
          data: {
            type: "array",
            items: {
              $ref: "#/components/schemas/Menu",
            },
          },
        },
        required: ["success", "message", "data"],
      },

      ErrorResponse: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: false,
          },
          code: {
            type: "string",
            example: "INTERNAL",
          },
          message: {
            type: "string",
          },
          details: {},
          requestId: {
            type: "string",
          },
        },
        required: ["success", "code", "message", "requestId"],
      },
    },

    responses: {
      BadRequest: {
        description: "Permintaan tidak valid",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse",
            },
          },
        },
      },
      NotFound: {
        description: "Data tidak ditemukan",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse",
            },
          },
        },
      },
      Conflict: {
        description: "Terjadi konflik data",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse",
            },
          },
        },
      },
      InternalServerError: {
        description: "Terjadi kesalahan pada server",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ErrorResponse",
            },
          },
        },
      },
    },
  },
};
