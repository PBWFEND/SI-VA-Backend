
import test from "node:test";
import assert from "node:assert/strict";

import {
  register,
  login,
  validasiNIM,
  validasiEmail,
  validasiPassword,
} from "./latihan.ts";

test("NIM harus terdiri dari 12 digit angka", () => {
  assert.equal(validasiNIM("240160221038"), true);
  assert.equal(validasiNIM("12345"), false);
  assert.equal(validasiNIM("24016022103A"), false);
});

test("Validasi email", () => {
  assert.equal(validasiEmail("resa@example.com"), true);
  assert.equal(validasiEmail("resaexample.com"), false);
});

test("Password minimal 8 karakter", () => {
  assert.equal(validasiPassword("Password123"), true);
  assert.equal(validasiPassword("12345"), false);
});

test("Registrasi berhasil dengan data valid", async () => {
  const hasil = await register({
    nama: "Resa",
    email: "resa@example.com",
    nim: "240160221038",
    password: "Password123",
  });

  assert.equal(hasil.status, 201);
});

test("Registrasi ditolak jika NIM duplikat", async () => {
  const hasil = await register({
    nama: "Resa Kedua",
    email: "resa2@example.com",
    nim: "240160221038",
    password: "Password123",
  });

  assert.equal(hasil.status, 409);
});

test("Login berhasil dengan password benar", async () => {
  const hasil = await login("resa@example.com", "Password123");

  assert.equal(hasil.status, 200);
});

test("Login ditolak dengan password salah", async () => {
  const hasil = await login("resa@example.com", "PasswordSalah");

  assert.equal(hasil.status, 401);
});

test("Login ditolak jika email tidak terdaftar", async () => {
  const hasil = await login("tidakada@example.com", "Password123");

  assert.equal(hasil.status, 401);
});


test("Login ditolak jika email berupa angka", async () => {
  const hasil = await login(123456, "Password123");

  assert.equal(hasil.status, 400);
});

test("Login ditolak jika password berupa angka", async () => {
  const hasil = await login("resa@example.com", 123456);

  assert.equal(hasil.status, 400);
});

test("Data registrasi tidak menampilkan salt dan password hash", async () => {
  const hasil = await register({
    nama: "Pengguna Baru",
    email: "pengguna-baru@example.com",
    nim: "240160221039",
    password: "Password123",
  });

  assert.equal(hasil.status, 201);
  assert.equal("salt" in hasil.data!, false);
  assert.equal("passwordHash" in hasil.data!, false);
});

test("Registrasi ditolak jika format NIM salah", async () => {
  const hasil = await register({
    nama: "Pengguna Salah",
    email: "nim-salah@example.com",
    nim: "12345",
    password: "Password123",
  });

  assert.equal(hasil.status, 400);
});