/**
 * Sumber tunggal (single source of truth) dokumen OpenAPI 3.1.0 Mahasiswa API.
 * Dibaca langsung dari Aktifitas-Kelompok/dokumentasi/openapi.mahasiswa.json agar
 * dokumentasi kelompok, /openapi.json, /docs, client.ts, dan test selalu identik.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { DaftarSkema, Skema } from "./skema.ts";

export interface ParameterDokumen {
  name: string;
  in: "query" | "path" | "header";
  required?: boolean;
  description: string;
  schema: Skema;
}

export interface ResponsDokumen {
  $ref?: string;
  description?: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: Record<string, { schema: Skema; example?: unknown }>;
}

export interface OperasiDokumen {
  operationId: string;
  tags: string[];
  summary: string;
  security?: Array<Record<string, string[]>>;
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
  components: {
    securitySchemes?: Record<string, unknown>;
    schemas: DaftarSkema;
    responses?: Record<string, ResponsDokumen>;
  };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const openApiPath = path.resolve(
  __dirname,
  "../../../Aktifitas-Kelompok/dokumentasi/openapi.mahasiswa.json",
);

export const dokumenOpenAPI: DokumenOpenAPI = JSON.parse(
  fs.readFileSync(openApiPath, "utf-8"),
) as DokumenOpenAPI;
