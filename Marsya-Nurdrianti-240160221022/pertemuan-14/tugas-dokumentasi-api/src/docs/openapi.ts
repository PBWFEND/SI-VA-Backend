/** Kontrak OpenAPI 3.1 untuk REST API Sistem Informasi Absensi Mahasiswa. */
export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Sistem Informasi Absensi Mahasiswa API",
    version: "1.0.0",
    description:
      "Dokumentasi REST API mini project Kelompok 4 SI-VA. Response error memakai code dan requestId untuk membantu client serta penelusuran log.",
    contact: { name: "Kelompok 4 SI-VA" },
  },
  servers: [{ url: "http://localhost:3000", description: "Server lokal" }],
  tags: [
    { name: "Absensi", description: "Pengelolaan data absensi mahasiswa" },
    { name: "Health", description: "Pemeriksaan layanan API dan database" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        operationId: "cekHealth",
        summary: "Memeriksa API dan koneksi database",
        responses: {
          "200": {
            description: "API aktif dan database dapat diakses.",
            headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/HealthResponse" }, example: { success: true, message: "API dan database terhubung" } } },
          },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/absensi": {
      get: {
        tags: ["Absensi"],
        operationId: "getDaftarAbsensi",
        summary: "Mengambil daftar absensi mahasiswa",
        description: "Filter dapat digunakan bersamaan. Jika filter tidak valid, server mengembalikan 400.",
        parameters: [
          { name: "nim", in: "query", required: false, description: "Filter berdasarkan NIM; tidak boleh kosong jika dikirim.", schema: { type: "string", minLength: 1 }, example: "240160221022" },
          { name: "status", in: "query", required: false, description: "Filter status kehadiran.", schema: { $ref: "#/components/schemas/StatusAbsensi" }, example: "Hadir" },
          { name: "tanggal", in: "query", required: false, description: "Filter tanggal dalam format YYYY-MM-DD.", schema: { type: "string", format: "date" }, example: "2026-12-20" },
        ],
        responses: {
          "200": {
            description: "Daftar absensi berhasil diambil.",
            headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiListResponse" }, example: { success: true, message: "Daftar absensi berhasil diambil", total: 1, data: [{ id: 1, nim: "240160221022", namaMahasiswa: "Marsya Nurdrianti", tanggal: "2026-12-20T00:00:00.000Z", waktuMasuk: "08:00", status: "Hadir", keterangan: "Hadir tepat waktu" }] } } },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      post: {
        tags: ["Absensi"],
        operationId: "buatAbsensi",
        summary: "Menambahkan data absensi baru",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiCreate" }, example: { nim: "990000001", namaMahasiswa: "Mahasiswa Uji", tanggal: "2026-12-20", waktuMasuk: "08:00", status: "Hadir", keterangan: "Data uji client" } } },
        },
        responses: {
          "201": {
            description: "Data absensi berhasil ditambahkan.",
            headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiItemResponse" } } },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
    "/api/absensi/{id}": {
      parameters: [{ $ref: "#/components/parameters/AbsensiId" }],
      get: {
        tags: ["Absensi"], operationId: "getDetailAbsensi", summary: "Mengambil detail absensi berdasarkan ID",
        responses: {
          "200": { description: "Data absensi ditemukan.", headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } }, content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiItemResponse" } } } },
          "400": { $ref: "#/components/responses/ValidationError" },
          "404": { $ref: "#/components/responses/NotFoundError" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      patch: {
        tags: ["Absensi"], operationId: "perbaruiAbsensi", summary: "Memperbarui data absensi secara parsial",
        description: "Kirim minimal satu field yang ingin diperbarui. Field yang didukung: nim, namaMahasiswa, tanggal, waktuMasuk, status, dan keterangan.",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiUpdate" }, example: { status: "Izin", keterangan: "Izin kegiatan kampus" } } } },
        responses: {
          "200": { description: "Data absensi berhasil diperbarui.", headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } }, content: { "application/json": { schema: { $ref: "#/components/schemas/AbsensiItemResponse" } } } },
          "400": { $ref: "#/components/responses/ValidationError" },
          "404": { $ref: "#/components/responses/NotFoundError" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
      delete: {
        tags: ["Absensi"], operationId: "hapusAbsensi", summary: "Menghapus data absensi berdasarkan ID",
        responses: {
          "204": { description: "Data berhasil dihapus. Response body kosong.", headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } } },
          "400": { $ref: "#/components/responses/ValidationError" },
          "404": { $ref: "#/components/responses/NotFoundError" },
          "500": { $ref: "#/components/responses/InternalError" },
        },
      },
    },
  },
  components: {
    headers: { RequestId: { description: "ID korelasi request untuk pencarian log server.", schema: { type: "string" }, example: "f9b8e1d0-6c11-4b29-9a01-abc123456789" } },
    parameters: {
      AbsensiId: { name: "id", in: "path", required: true, description: "ID absensi berupa bilangan bulat positif.", schema: { type: "integer", minimum: 1 }, example: 1 },
    },
    responses: {
      ValidationError: {
        description: "Request tidak memenuhi validasi.",
        headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: { success: false, code: "VALIDATION_ERROR", message: "Parameter filter 'status' tidak valid", requestId: "req-validation-001" } } },
      },
      NotFoundError: {
        description: "Data absensi tidak ditemukan.",
        headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: { success: false, code: "NOT_FOUND", message: "Data absensi tidak ditemukan", requestId: "req-not-found-001" } } },
      },
      InternalError: {
        description: "Terjadi kegagalan internal server atau database.",
        headers: { "X-Request-Id": { $ref: "#/components/headers/RequestId" } },
        content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: { success: false, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server", requestId: "req-internal-001" } } },
      },
    },
    schemas: {
      StatusAbsensi: { type: "string", enum: ["Hadir", "Izin", "Sakit", "Alpa"], description: "Status kehadiran mahasiswa." },
      Absensi: {
        type: "object", required: ["id", "nim", "namaMahasiswa", "tanggal", "status"],
        properties: {
          id: { type: "integer", minimum: 1, example: 1 },
          nim: { type: "string", example: "240160221022" },
          namaMahasiswa: { type: "string", example: "Marsya Nurdrianti" },
          tanggal: { type: "string", format: "date-time", example: "2026-12-20T00:00:00.000Z" },
          waktuMasuk: { type: ["string", "null"], example: "08:00" },
          status: { $ref: "#/components/schemas/StatusAbsensi" },
          keterangan: { type: ["string", "null"], example: "Hadir tepat waktu" },
        },
      },
      AbsensiCreate: {
        type: "object", additionalProperties: false, required: ["nim", "namaMahasiswa", "tanggal", "status"],
        properties: {
          nim: { type: "string", minLength: 1, example: "990000001" },
          namaMahasiswa: { type: "string", minLength: 1, example: "Mahasiswa Uji" },
          tanggal: { type: "string", format: "date", example: "2026-12-20" },
          waktuMasuk: { type: ["string", "null"], example: "08:00" },
          status: { $ref: "#/components/schemas/StatusAbsensi" },
          keterangan: { type: ["string", "null"], example: "Data uji" },
        },
      },
      AbsensiUpdate: {
        type: "object", additionalProperties: false, minProperties: 1,
        properties: {
          nim: { type: "string", minLength: 1 },
          namaMahasiswa: { type: "string", minLength: 1 },
          tanggal: { type: "string", format: "date" },
          waktuMasuk: { type: ["string", "null"] },
          status: { $ref: "#/components/schemas/StatusAbsensi" },
          keterangan: { type: ["string", "null"] },
        },
      },
      AbsensiListResponse: {
        type: "object", required: ["success", "message", "total", "data"],
        properties: { success: { type: "boolean", const: true }, message: { type: "string" }, total: { type: "integer", minimum: 0 }, data: { type: "array", items: { $ref: "#/components/schemas/Absensi" } } },
      },
      AbsensiItemResponse: {
        type: "object", required: ["success", "message", "data"],
        properties: { success: { type: "boolean", const: true }, message: { type: "string" }, data: { $ref: "#/components/schemas/Absensi" } },
      },
      HealthResponse: { type: "object", required: ["success", "message"], properties: { success: { type: "boolean", const: true }, message: { type: "string" } } },
      ErrorResponse: {
        type: "object", required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean", const: false },
          code: { type: "string", enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "DATABASE_ERROR", "INTERNAL_ERROR", "UNAUTHORIZED", "FORBIDDEN", "PAYLOAD_TOO_LARGE"] },
          message: { type: "string" },
          details: {},
          requestId: { type: "string", minLength: 1 },
        },
      },
    },
  },
} as const;
