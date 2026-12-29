/** Client demo yang membaca OpenAPI, mengirim dua request, lalu memvalidasi response. */
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

type JsonObject = Record<string, any>;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Validasi kontrak gagal: ${message}`);
}

function resolveSchema(schema: JsonObject, document: JsonObject): JsonObject {
  if (!schema.$ref) return schema;
  const parts = String(schema.$ref).replace(/^#\//, "").split("/");
  let current: any = document;
  for (const part of parts) current = current?.[part];
  assert(current && typeof current === "object", `referensi schema ${schema.$ref} tidak ditemukan`);
  return current;
}

function validate(value: any, schemaInput: JsonObject, document: JsonObject, location = "response"): void {
  const schema = resolveSchema(schemaInput, document);
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const valid = types.some((type: string) => {
      if (type === "null") return value === null;
      if (type === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
      if (type === "array") return Array.isArray(value);
      if (type === "integer") return Number.isInteger(value);
      if (type === "number") return typeof value === "number";
      return typeof value === type;
    });
    assert(valid, `${location} harus bertipe ${types.join(" | ")}`);
  }
  if ("const" in schema) assert(value === schema.const, `${location} harus bernilai ${schema.const}`);
  if (schema.enum) assert(schema.enum.includes(value), `${location} tidak termasuk enum yang diizinkan`);
  if (schema.type === "object" || (!schema.type && value && typeof value === "object" && !Array.isArray(value))) {
    for (const key of schema.required ?? []) assert(Object.prototype.hasOwnProperty.call(value, key), `${location}.${key} wajib tersedia`);
    for (const [key, childSchema] of Object.entries(schema.properties ?? {})) {
      if (Object.prototype.hasOwnProperty.call(value, key)) validate(value[key], childSchema as JsonObject, document, `${location}.${key}`);
    }
  }
  if (schema.type === "array") {
    assert(Array.isArray(value), `${location} harus berupa array`);
    if (schema.items) value.forEach((item, index) => validate(item, schema.items, document, `${location}[${index}]`));
  }
  if (schema.minLength !== undefined) assert(typeof value === "string" && value.length >= schema.minLength, `${location} terlalu pendek`);
  if (schema.minimum !== undefined) assert(typeof value === "number" && value >= schema.minimum, `${location} di bawah batas minimum`);
}

async function loadContract(): Promise<JsonObject> {
  const response = await fetch(`${BASE_URL}/openapi.json`);
  assert(response.status === 200, `GET /openapi.json menghasilkan HTTP ${response.status}`);
  const document = await response.json() as JsonObject;
  assert(document.openapi === "3.1.0", "dokumen harus OpenAPI 3.1.0");
  assert(document.paths && document.components?.schemas, "paths dan components.schemas harus tersedia");
  console.log(`✓ Kontrak terbaca: ${document.info.title} v${document.info.version}`);
  return document;
}

async function callAndValidate(document: JsonObject, path: string, method: string): Promise<JsonObject> {
  const pathItem = document.paths[path];
  const operation = pathItem?.[method.toLowerCase()];
  assert(operation, `${method} ${path} tidak ditemukan pada kontrak`);
  const response = await fetch(`${BASE_URL}${path}`, { method });
  const documentedResponse = operation.responses?.[String(response.status)];
  assert(documentedResponse, `${method} ${path} mengembalikan status ${response.status} yang tidak didokumentasikan`);

  if (response.status === 204) {
    console.log(`✓ ${method} ${path}: HTTP 204 (tanpa body)`);
    return { status: response.status };
  }

  const body = await response.json() as JsonObject;
  const responseSchema = documentedResponse.content?.["application/json"]?.schema;
  assert(responseSchema, `${method} ${path} tidak memiliki schema response JSON`);
  validate(body, responseSchema, document);
  const requestId = response.headers.get("x-request-id");
  if (body.success === false) assert(body.requestId || requestId, "error response harus memiliki requestId di body atau header");
  console.log(`✓ ${method} ${path}: HTTP ${response.status}, schema response valid`);
  return body;
}

async function main() {
  const document = await loadContract();
  const health = await callAndValidate(document, "/api/health", "GET");
  assert(health.success === true, "API health tidak menyatakan success=true");

  const list = await callAndValidate(document, "/api/absensi", "GET");
  assert(Array.isArray(list.data), "data daftar absensi harus berupa array");
  console.log(`Jumlah data absensi yang diterima: ${list.total}`);
  console.log("Demo integrasi selesai: minimal dua request berhasil diperiksa berdasarkan kontrak OpenAPI.");
}

main().catch((error) => {
  console.error("✗ Demo client gagal:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
