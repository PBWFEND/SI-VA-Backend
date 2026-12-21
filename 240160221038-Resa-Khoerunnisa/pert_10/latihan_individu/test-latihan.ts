
import test from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET =
  "rahasia-latihan-jwt-baloh-kopi-adhikari-2026";

import {
  login,
  aksesEndpointStaf,
} from "./latihan.ts";

// Pengujian 1: Login dengan akun yang benar
test("Login staf berhasil mendapatkan token JWT", () => {
  const hasil = login("staf@baloh.com", "staf12345");

  assert.equal(hasil.status, 200);
  assert.ok(hasil.token);
});

// Pengujian 2: Akses endpoint tanpa token
test("Akses endpoint tanpa token ditolak", () => {
  const hasil = aksesEndpointStaf();

  assert.equal(hasil.status, 401);
});

// Pengujian 3: Akses menggunakan token tidak valid
test("Akses dengan token tidak valid ditolak", () => {
  const hasil = aksesEndpointStaf("token-salah");

  assert.equal(hasil.status, 401);
});

// Pengujian 4: Customer mencoba mengakses endpoint staf
test("Customer tidak dapat mengakses endpoint khusus staf", () => {
  const hasilLogin = login(
    "customer@baloh.com",
    "customer123"
  );

  assert.ok(hasilLogin.token);

  const hasil = aksesEndpointStaf(hasilLogin.token);

  assert.equal(hasil.status, 403);
});

// Pengujian 5: Staf mengakses endpoint menggunakan token valid
test("Staf berhasil mengakses endpoint khusus staf", () => {
  const hasilLogin = login(
    "staf@baloh.com",
    "staf12345"
  );

  assert.ok(hasilLogin.token);

  const hasil = aksesEndpointStaf(hasilLogin.token);

  assert.equal(hasil.status, 200);
  assert.equal(hasil.data?.role, "staf");
});
