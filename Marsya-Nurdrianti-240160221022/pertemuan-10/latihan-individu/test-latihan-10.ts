import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import type { Server } from "node:http";
import {
  app,
  ensureSeedUsers,
  TEST_ACCOUNT_PASSWORDS,
} from "./latihan-10.ts";

// Atur secret acak minimal 32 byte khusus untuk sesi pengujian ini.
const TEST_JWT_SECRET = randomBytes(32).toString("hex");
process.env.JWT_SECRET = TEST_JWT_SECRET;
process.env.JWT_EXPIRES_IN = "15m";

interface TestResult {
  no: number;
  skenario: string;
  expected: string;
  actual: string;
  status: "PASS" | "FAIL";
}

interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

const results: TestResult[] = [];
let counter = 1;

function recordTest(
  skenario: string,
  expected: string,
  actual: string,
  condition: boolean
): void {
  const status: "PASS" | "FAIL" = condition ? "PASS" : "FAIL";
  results.push({
    no: counter++,
    skenario,
    expected,
    actual,
    status,
  });
  console.log(`${condition ? "✔ [PASS]" : "✖ [FAIL]"} #${results.length} ${skenario} | ${actual}`);
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Format JWT tidak memiliki 3 bagian");
  }
  const json = Buffer.from(parts[1]!, "base64url").toString("utf8");
  return JSON.parse(json) as Record<string, unknown>;
}

function corruptTokenOneChar(token: string): string {
  const lastChar = token.at(-1);
  const replacement = lastChar === "a" ? "b" : "a";
  return `${token.slice(0, -1)}${replacement}`;
}

async function main(): Promise<void> {
  console.log("==============================================================");
  console.log(" LATIHAN INDIVIDU PERTEMUAN 10 - MARSYA NURDRIANTI");
  console.log(" NIM: 240160221022 | Kelas: SI-VA");
  console.log(" JWT, Middleware Authentication, dan Role Ketiga (staf)");
  console.log("==============================================================\n");

  await ensureSeedUsers();

  const server: Server = app.listen(0);
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Server pengujian gagal dijalankan");
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Login role staf
    const loginStafRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "staf@absensi.test",
        password: TEST_ACCOUNT_PASSWORDS.staf,
      }),
    });
    const loginStafBody = (await loginStafRes.json()) as ApiResponse<{
      token: string;
      user: Record<string, unknown>;
    }>;
    const tokenStaf = loginStafBody.data?.token ?? "";

    recordTest(
      "Login akun role staf berhasil dan menerbitkan JWT",
      "HTTP 200 + token 3 bagian",
      `HTTP ${loginStafRes.status} (bagian token: ${tokenStaf.split(".").length})`,
      loginStafRes.status === 200 &&
        loginStafBody.success === true &&
        tokenStaf.split(".").length === 3 &&
        loginStafBody.data?.user?.role === "staf" &&
        !("passwordHash" in (loginStafBody.data?.user ?? {}))
    );

    // Cek isi klaim JWT agar bebas data sensitif dan memiliki exp
    const payloadStaf = decodeJwtPayload(tokenStaf);
    recordTest(
      "Payload JWT hanya memuat klaim minimal (sub, role, iat, exp)",
      "sub, role, iat, exp tanpa password",
      `keys: ${Object.keys(payloadStaf).join(", ")}`,
      typeof payloadStaf.sub === "number" &&
        payloadStaf.role === "staf" &&
        typeof payloadStaf.iat === "number" &&
        typeof payloadStaf.exp === "number" &&
        !("password" in payloadStaf) &&
        !("passwordHash" in payloadStaf)
    );

    // 2. Login role dosen
    const loginDosenRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dosen@absensi.test",
        password: TEST_ACCOUNT_PASSWORDS.dosen,
      }),
    });
    const loginDosenBody = (await loginDosenRes.json()) as ApiResponse<{
      token: string;
      user: Record<string, unknown>;
    }>;
    const tokenDosen = loginDosenBody.data?.token ?? "";

    recordTest(
      "Login akun role dosen berhasil",
      "HTTP 200 + token",
      `HTTP ${loginDosenRes.status}`,
      loginDosenRes.status === 200 && tokenDosen.length > 0
    );

    // 3. Login role mahasiswa
    const loginMhsRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "marsya.mhs@absensi.test",
        password: TEST_ACCOUNT_PASSWORDS.mahasiswa,
      }),
    });
    const loginMhsBody = (await loginMhsRes.json()) as ApiResponse<{
      token: string;
      user: Record<string, unknown>;
    }>;
    const tokenMahasiswa = loginMhsBody.data?.token ?? "";

    recordTest(
      "Login akun role mahasiswa berhasil",
      "HTTP 200 + token",
      `HTTP ${loginMhsRes.status}`,
      loginMhsRes.status === 200 && tokenMahasiswa.length > 0
    );

    // 4. Login password salah
    const loginWrongPassRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "staf@absensi.test",
        password: "PasswordSalah123!",
      }),
    });
    const loginWrongPassBody = (await loginWrongPassRes.json()) as ApiResponse;

    recordTest(
      "Login dengan password salah ditolak",
      "HTTP 401",
      `HTTP ${loginWrongPassRes.status}`,
      loginWrongPassRes.status === 401 && loginWrongPassBody.success === false
    );

    // 5. Login tipe input salah
    const loginInvalidTypeRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: 12345,
        password: true,
      }),
    });
    recordTest(
      "Login dengan tipe input keliru ditolak",
      "HTTP 400",
      `HTTP ${loginInvalidTypeRes.status}`,
      loginInvalidTypeRes.status === 400
    );

    // 6. Akses /protected/me dengan token valid (staf)
    const meRes = await fetch(`${baseUrl}/protected/me`, {
      headers: { Authorization: `Bearer ${tokenStaf}` },
    });
    const meBody = (await meRes.json()) as ApiResponse<{ role: string }>;
    recordTest(
      "Akses /protected/me dengan token staf valid",
      "HTTP 200",
      `HTTP ${meRes.status} (role: ${meBody.data?.role})`,
      meRes.status === 200 && meBody.data?.role === "staf"
    );

    // 7. Akses endpoint khusus staf tanpa token
    const noTokenRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`);
    recordTest(
      "Akses /protected/staf/rekap-absensi tanpa token ditolak",
      "HTTP 401",
      `HTTP ${noTokenRes.status}`,
      noTokenRes.status === 401
    );

    // 8. Akses endpoint khusus staf dengan skema header salah (Basic)
    const wrongSchemeRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Basic ${tokenStaf}` },
    });
    recordTest(
      "Akses /protected/staf/rekap-absensi dengan skema Basic ditolak",
      "HTTP 401",
      `HTTP ${wrongSchemeRes.status}`,
      wrongSchemeRes.status === 401
    );

    // 9. Akses endpoint khusus staf dengan token rusak (1 karakter diubah)
    const corruptedToken = corruptTokenOneChar(tokenStaf);
    const corruptedRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${corruptedToken}` },
    });
    recordTest(
      "Akses /protected/staf/rekap-absensi dengan token rusak ditolak",
      "HTTP 401",
      `HTTP ${corruptedRes.status}`,
      corruptedRes.status === 401
    );

    // 10. Akses dengan token yang ditandatangani secret berbeda
    const wrongSecretToken = jwt.sign(
      { sub: 3, role: "staf" },
      randomBytes(32).toString("hex"),
      { algorithm: "HS256", expiresIn: "15m" }
    );
    const wrongSecretRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${wrongSecretToken}` },
    });
    recordTest(
      "Akses dengan token ber-signature secret lain ditolak",
      "HTTP 401",
      `HTTP ${wrongSecretRes.status}`,
      wrongSecretRes.status === 401
    );

    // 11. Akses dengan token yang klaim exp-nya sudah kedaluwarsa
    const expiredToken = jwt.sign(
      {
        sub: 3,
        role: "staf",
        exp: Math.floor(Date.now() / 1000) - 60,
      },
      TEST_JWT_SECRET,
      { algorithm: "HS256" }
    );
    const expiredRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    recordTest(
      "Akses dengan token kedaluwarsa (exp lewat) ditolak",
      "HTTP 401",
      `HTTP ${expiredRes.status}`,
      expiredRes.status === 401
    );

    // 12. Akses endpoint khusus staf dengan role mahasiswa (403 Forbidden)
    const mhsToStafRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${tokenMahasiswa}` },
    });
    recordTest(
      "Akses /protected/staf/rekap-absensi dengan role mahasiswa ditolak",
      "HTTP 403",
      `HTTP ${mhsToStafRes.status}`,
      mhsToStafRes.status === 403
    );

    // 13. Akses endpoint khusus staf dengan role dosen (403 Forbidden)
    const dosenToStafRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${tokenDosen}` },
    });
    recordTest(
      "Akses /protected/staf/rekap-absensi dengan role dosen ditolak",
      "HTTP 403",
      `HTTP ${dosenToStafRes.status}`,
      dosenToStafRes.status === 403
    );

    // 14. Akses endpoint khusus staf dengan role staf (200 OK)
    const stafToStafRes = await fetch(`${baseUrl}/protected/staf/rekap-absensi`, {
      headers: { Authorization: `Bearer ${tokenStaf}` },
    });
    const stafToStafBody = (await stafToStafRes.json()) as ApiResponse<unknown[]>;
    recordTest(
      "Akses /protected/staf/rekap-absensi dengan role staf diizinkan",
      "HTTP 200",
      `HTTP ${stafToStafRes.status} (jumlah data: ${stafToStafBody.data?.length ?? 0})`,
      stafToStafRes.status === 200 &&
        stafToStafBody.success === true &&
        Array.isArray(stafToStafBody.data)
    );

    // 15. Akses endpoint khusus dosen oleh staf (403 Forbidden)
    const stafToDosenRes = await fetch(`${baseUrl}/protected/pengguna`, {
      headers: { Authorization: `Bearer ${tokenStaf}` },
    });
    recordTest(
      "Akses /protected/pengguna dengan role staf ditolak",
      "HTTP 403",
      `HTTP ${stafToDosenRes.status}`,
      stafToDosenRes.status === 403
    );

    // 16. Akses endpoint khusus dosen oleh dosen (200 OK)
    const dosenToDosenRes = await fetch(`${baseUrl}/protected/pengguna`, {
      headers: { Authorization: `Bearer ${tokenDosen}` },
    });
    recordTest(
      "Akses /protected/pengguna dengan role dosen diizinkan",
      "HTTP 200",
      `HTTP ${dosenToDosenRes.status}`,
      dosenToDosenRes.status === 200
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }

  console.log("\n==============================================================");
  console.log(" REKAPITULASI PENGUJIAN PERTEMUAN 10");
  console.log("==============================================================");

  const passCount = results.filter((r) => r.status === "PASS").length;
  const failCount = results.length - passCount;

  console.table(results);
  console.log(`Total pengujian : ${results.length}`);
  console.log(`Lulus (PASS)    : ${passCount}`);
  console.log(`Gagal (FAIL)    : ${failCount}`);
  console.log(
    `Persentase      : ${((passCount / results.length) * 100).toFixed(2)}%`
  );

  if (failCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error("Terjadi kesalahan saat pengujian Pertemuan 10:", error);
  process.exitCode = 1;
});
