import { existsSync } from "node:fs";
import path from "node:path";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/env.ts";
const akar = path.resolve(import.meta.dirname, "..");
const envLokal = existsSync(path.join(akar, ".env"));
if (envLokal) process.loadEnvFile(path.join(akar, ".env"));
const masalah: string[] = [];
const versiNode = process.versions.node;
const mayor = Number.parseInt(versiNode.split(".")[0] ?? "0", 10);
if (!Number.isInteger(mayor) || mayor < 22) masalah.push(`Node.js minimal versi 22 (terpasang ${versiNode})`);
let konf;
try { konf = bacaKonfigurasi(process.env); } catch (e) { if (e instanceof KonfigurasiError) masalah.push(...e.masalah); else throw e; }
const buildAda = existsSync(path.join(akar, "dist", "server.js"));
if (konf?.lingkungan === "production" && !buildAda) masalah.push("dist/server.js belum ada; jalankan npm run build");
process.stdout.write(`${JSON.stringify({ node: versiNode, envLokal, lingkungan: konf?.lingkungan ?? "(tidak valid)", port: konf?.port ?? "-", databaseUrl: konf ? samarkanDatabaseUrl(konf.databaseUrl) : "-", buildSiap: buildAda, masalah }, null, 2)}\n`);
process.exitCode = masalah.length > 0 ? 1 : 0;
