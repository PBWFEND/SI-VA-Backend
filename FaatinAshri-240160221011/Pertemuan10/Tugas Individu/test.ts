
const BASE_URL = process.env.API_URL || "http://localhost:3008";

const email = `test${Date.now()}@example.com`;
const password = "PasswordTest123";

let accessToken = "";
let passed = 0;
let failed = 0;

async function test(
  name: string,
  callback: () => Promise<void>
) {
  try {
    await callback();
    passed++;
    console.log(`✅ PASS - ${name}`);
  } catch (error) {
    failed++;
    console.log(`❌ FAIL - ${name}`);
    console.log(
      error instanceof Error ? error.message : error
    );
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  console.log("\n=== PENGUJIAN JWT PERPUSTAKAAN ===\n");

  // 1. Registrasi dan percobaan mengubah role
  await test("Registrasi berhasil dan role tidak bisa dimanipulasi", async () => {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: "User Pengujian",
        email,
        password,
        role: "admin",
      }),
    });

    const result = await response.json();

    assert(response.status === 201, "Registrasi tidak berhasil");
    assert(result.data.role === "mahasiswa", "Role berhasil dimanipulasi");
  });

  // 2. Login dengan password salah
  await test("Login dengan password salah ditolak", async () => {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password: "PasswordSalah123",
      }),
    });

    assert(response.status === 401, "Seharusnya mendapat HTTP 401");
  });

  // 3. Login berhasil
  await test("Login berhasil menghasilkan access token", async () => {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    assert(response.status === 200, "Login gagal");
    assert(
      typeof result.data?.accessToken === "string",
      "Access token tidak ditemukan"
    );

    accessToken = result.data.accessToken;
  });

  // 4. Akses tanpa token
  await test("Endpoint buku tanpa token ditolak", async () => {
    const response = await fetch(`${BASE_URL}/api/buku`);

    assert(response.status === 401, "Seharusnya mendapat HTTP 401");
  });

  // 5. Akses dengan token palsu
  await test("Endpoint buku dengan token tidak valid ditolak", async () => {
    const response = await fetch(`${BASE_URL}/api/buku`, {
      headers: {
        Authorization: "Bearer token-palsu",
      },
    });

    assert(response.status === 401, "Seharusnya mendapat HTTP 401");
  });

  // 6. Akses dengan token valid
  await test("Endpoint buku dengan token valid berhasil", async () => {
    assert(accessToken !== "", "Token login tidak tersedia");

    const response = await fetch(`${BASE_URL}/api/buku`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    assert(response.status === 200, "Seharusnya mendapat HTTP 200");
  });

  // 7. Mahasiswa mencoba menambah buku
  await test("Role mahasiswa tidak boleh menambah buku", async () => {
    assert(accessToken !== "", "Token login tidak tersedia");

    const response = await fetch(`${BASE_URL}/api/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        judul: "Buku Pengujian",
        penulis: "Penulis Pengujian",
        tahun: 2025,
        stok: 1,
      }),
    });

    assert(response.status === 403, "Seharusnya mendapat HTTP 403");
  });

  console.log("\n=== RINGKASAN HASIL ===");
  console.log(`Total pengujian : ${passed + failed}`);
  console.log(`Berhasil        : ${passed}`);
  console.log(`Gagal           : ${failed}`);
  console.log("========================\n");

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Pengujian tidak dapat dijalankan:", error);
  process.exitCode = 1;
});
