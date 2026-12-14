import {
  cariBukuTerparameterisasi,
  postBukuAman,
  strictPostBukuLimiter,
  type KonteksRequest,
} from "./latihan-11.ts";

let passed = 0;
let failed = 0;

function test(name: string, condition: boolean, detail: string) {
  if (condition) {
    passed++;
    console.log(`✅ PASS - ${name} | ${detail}`);
  } else {
    failed++;
    console.log(`❌ FAIL - ${name} | ${detail}`);
  }
}

const bodyValid = { judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", stok: 5 };
const request = (ip: string, headers: Record<string, string | undefined> = {}, body: unknown = bodyValid): KonteksRequest => ({ ip, headers, body });

function runTests() {
  console.log("=== PENGUJIAN LATIHAN INDIVIDU PERTEMUAN 11 ===\n");

  strictPostBukuLimiter.reset();
  const shortTitle = postBukuAman(request("192.168.1.10", {}, { ...bodyValid, judul: "Al" }));
  test("Judul kurang dari 3 karakter ditolak", shortTitle.status === 400 && Array.isArray(shortTitle.body.errors) && (shortTitle.body.errors as string[]).some((e) => e.includes("minimal 3 karakter")), `HTTP ${shortTitle.status}`);

  strictPostBukuLimiter.reset();
  const validTitle = postBukuAman(request("192.168.1.11"));
  test("Judul valid diterima", validTitle.status === 201, `HTTP ${validTitle.status}`);

  strictPostBukuLimiter.reset();
  const ip = "10.0.0.99";
  const firstThree = [1, 2, 3].map(() => postBukuAman(request(ip)));
  const fourth = postBukuAman(request(ip));
  test("Tiga request pertama diizinkan", firstThree.every((r) => r.status === 201), `Status: ${firstThree.map((r) => r.status).join(", ")}`);
  test("Request keempat dibatasi", fourth.status === 429 && fourth.headers["Retry-After"] !== undefined, `HTTP ${fourth.status}, Retry-After: ${fourth.headers["Retry-After"]}`);

  strictPostBukuLimiter.reset();
  const allowedOrigin = postBukuAman(request("192.168.1.12", { origin: "http://localhost:5173" }));
  test("Origin terdaftar menerima header CORS", allowedOrigin.headers["Access-Control-Allow-Origin"] === "http://localhost:5173", `Allow-Origin: ${allowedOrigin.headers["Access-Control-Allow-Origin"]}`);

  strictPostBukuLimiter.reset();
  const foreignOrigin = postBukuAman(request("192.168.1.13", { origin: "https://evil.test" }));
  test("Origin asing tidak menerima header CORS", !("Access-Control-Allow-Origin" in foreignOrigin.headers), `Header Allow-Origin ada: ${"Access-Control-Allow-Origin" in foreignOrigin.headers}`);

  strictPostBukuLimiter.reset();
  const headers = postBukuAman(request("192.168.1.14")).headers;
  test("Header keamanan representatif tersedia", headers["X-Content-Type-Options"] === "nosniff" && headers["X-Frame-Options"] === "SAMEORIGIN", `nosniff: ${headers["X-Content-Type-Options"]}; frame: ${headers["X-Frame-Options"]}`);

  const injection = cariBukuTerparameterisasi("' OR '1'='1");
  test("Payload SQL injection diperlakukan sebagai teks pencarian", injection.length === 0, `Jumlah hasil: ${injection.length}`);

  console.log("\n=== RINGKASAN ===");
  console.log(`Total pengujian : ${passed + failed}`);
  console.log(`Berhasil        : ${passed}`);
  console.log(`Gagal           : ${failed}`);
  console.log(`Persentase      : ${((passed / (passed + failed)) * 100).toFixed(0)}%`);

  if (failed > 0) process.exitCode = 1;
}

runTests();
