import { app } from "./src/app.ts";
import { prisma } from "./src/client.ts";
import type { Server } from "node:http";

const TEST_EMAIL = `marsya.auth.${Date.now()}@example.test`;
const TEST_NIM = "990160221022";

async function main() {
  const server: Server = app.listen(0);
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Server pengujian gagal dimulai");
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const results: { name: string; passed: boolean; status: number }[] = [];

  async function check(name: string, path: string, payload: unknown, expected: number, extra?: (body: any) => boolean) {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json() as any;
    const passed = response.status === expected && (extra ? extra(body) : body.success === (expected === 200 || expected === 201));
    results.push({ name, passed, status: response.status });
    console.log(`${passed ? "PASS" : "FAIL"} | ${name} | HTTP ${response.status} (target ${expected})`);
    return body;
  }

  try {
    await prisma.user.deleteMany({ where: { OR: [{ email: TEST_EMAIL }, { nim: TEST_NIM }] } });

    const registered = await check("Register berhasil", "/auth/register", {
      nama: "Marsya Nurdrianti",
      nim: TEST_NIM,
      email: TEST_EMAIL,
      password: "PasswordAman123",
    }, 201, (body) => body.success === true && body.data?.email === TEST_EMAIL &&
      !("password" in body.data) && !("passwordHash" in body.data));

    await check("Email duplikat ditolak", "/auth/register", {
      nama: "Marsya Nurdrianti",
      nim: "990160221023",
      email: TEST_EMAIL,
      password: "PasswordAman123",
    }, 409, (body) => body.success === false);

    await check("Input tidak valid ditolak", "/auth/register", {
      nama: "M",
      nim: "abc",
      email: "bukan-email",
      password: "123",
    }, 400, (body) => body.success === false);

    await check("Login berhasil", "/auth/login", {
      email: TEST_EMAIL,
      password: "PasswordAman123",
    }, 200, (body) => body.success === true && body.data?.email === TEST_EMAIL &&
      !("password" in body.data) && !("passwordHash" in body.data));

    await check("Password salah ditolak", "/auth/login", {
      email: TEST_EMAIL,
      password: "PasswordSalah123",
    }, 401, (body) => body.success === false && body.message === "Email atau password salah");

    await check("Email tidak terdaftar ditolak dengan pesan umum", "/auth/login", {
      email: "tidakada@example.test",
      password: "PasswordAman123",
    }, 401, (body) => body.success === false && body.message === "Email atau password salah");
  } finally {
    await prisma.user.deleteMany({ where: { OR: [{ email: TEST_EMAIL }, { nim: TEST_NIM }] } });
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await prisma.$disconnect();
  }

  const passed = results.filter((item) => item.passed).length;
  console.log(`\nHasil pengujian authentication: ${passed}/${results.length} PASS`);
  if (passed !== results.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error("Pengujian authentication gagal:", error);
  process.exitCode = 1;
});
