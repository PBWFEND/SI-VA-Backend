import {
  isValidNIM,
  hashPassword,
  verifyPassword,
} from "./latihan-9.ts";

interface TestReport {
  no: number;
  skenario: string;
  expected: string;
  actual: string;
  status: "PASS" | "FAIL";
}

interface User {
  id: number;
  nim: string;
  nama: string;
  email: string;
  passwordHash: string;
}

const reports: TestReport[] = [];
let testNo = 1;

function assertTest(
  skenario: string,
  expected: string,
  actual: string,
  condition: boolean
): void {
  reports.push({
    no: testNo++,
    skenario,
    expected,
    actual,
    status: condition ? "PASS" : "FAIL",
  });

  console.log(
    `${condition ? "✔ [PASS]" : "✖ [FAIL]"} #${reports.length} ${skenario} | ${actual}`
  );
}

async function runTests(): Promise<void> {
  console.log("==============================================================");
  console.log(" LATIHAN INDIVIDU PERTEMUAN 9 - MARSYA NURDRIANTI");
  console.log(" NIM: 240160221022");
  console.log("==============================================================\n");

  console.log("--- PENGUJIAN VALIDASI NIM ---");

  const nimValid = isValidNIM("240160221022");
  assertTest(
    "NIM 12 digit angka",
    "Valid",
    nimValid.valid ? "Valid" : "Invalid",
    nimValid.valid
  );

  const nimHuruf = isValidNIM("24016022ABC");
  assertTest(
    "NIM mengandung huruf",
    "Invalid",
    nimHuruf.valid ? "Valid" : "Invalid",
    !nimHuruf.valid
  );

  const nimPendek = isValidNIM("12345");
  assertTest(
    "NIM kurang dari 8 digit",
    "Invalid",
    nimPendek.valid ? "Valid" : "Invalid",
    !nimPendek.valid
  );

  const nimBukanString = isValidNIM(240160221022);
  assertTest(
    "NIM dengan tipe number",
    "Invalid",
    nimBukanString.valid ? "Valid" : "Invalid",
    !nimBukanString.valid
  );

  const nimSimbol = isValidNIM("24016022-022");
  assertTest(
    "NIM mengandung simbol",
    "Invalid",
    nimSimbol.valid ? "Valid" : "Invalid",
    !nimSimbol.valid
  );

  console.log("\n--- PENGUJIAN PASSWORD HASHING DAN LOGIN ---");

  const passwordAsli = "MarsyaAman2026!";
  const passwordHash = await hashPassword(passwordAsli);

  const mockDatabase: User[] = [
    {
      id: 1,
      nim: "240160221022",
      nama: "Marsya Nurdrianti",
      email: "marsya@absensi.test",
      passwordHash,
    },
  ];

  // Simulasi register untuk memastikan NIM dan email tidak duplikat.
  const isIdentityUnique = (nim: string, email: string): boolean => {
    return !mockDatabase.some(
      (user) => user.nim === nim || user.email === email
    );
  };

  const nimDuplikat = isIdentityUnique(
    "240160221022",
    "marsya.lain@absensi.test"
  );
  assertTest(
    "NIM yang sudah terdaftar ditolak",
    "Duplikat ditolak",
    nimDuplikat ? "Diterima" : "Duplikat ditolak",
    !nimDuplikat
  );

  const emailDuplikat = isIdentityUnique(
    "240160221023",
    "marsya@absensi.test"
  );
  assertTest(
    "Email yang sudah terdaftar ditolak",
    "Duplikat ditolak",
    emailDuplikat ? "Diterima" : "Duplikat ditolak",
    !emailDuplikat
  );

  const simulateLogin = async (
    inputEmail: unknown,
    inputPassword: unknown
  ) => {
    if (
      typeof inputEmail !== "string" ||
      typeof inputPassword !== "string"
    ) {
      return {
        status: 400,
        message: "Format input tidak valid (harus string)",
      };
    }

    const user = mockDatabase.find((item) => item.email === inputEmail);

    if (!user) {
      return {
        status: 401,
        message: "Email atau kata sandi salah",
      };
    }

    const passwordCocok = await verifyPassword(
      inputPassword,
      user.passwordHash
    );

    if (!passwordCocok) {
      return {
        status: 401,
        message: "Email atau kata sandi salah",
      };
    }

    // Hanya mengembalikan profil publik, bukan password atau passwordHash.
    return {
      status: 200,
      message: "Login berhasil",
      data: {
        id: user.id,
        nim: user.nim,
        nama: user.nama,
        email: user.email,
      },
    };
  };

  const loginBenar = await simulateLogin(
    "marsya@absensi.test",
    passwordAsli
  );
  assertTest(
    "Login dengan email dan password benar",
    "Status 200",
    `Status ${loginBenar.status}`,
    loginBenar.status === 200
  );

  const loginPasswordSalah = await simulateLogin(
    "marsya@absensi.test",
    "passwordSalah123"
  );
  assertTest(
    "Login dengan password salah",
    "Status 401",
    `Status ${loginPasswordSalah.status}`,
    loginPasswordSalah.status === 401
  );

  const loginEmailTidakAda = await simulateLogin(
    "tidakada@absensi.test",
    passwordAsli
  );
  assertTest(
    "Login dengan email tidak terdaftar",
    "Status 401",
    `Status ${loginEmailTidakAda.status}`,
    loginEmailTidakAda.status === 401
  );

  const loginTipeKeliru = await simulateLogin(
    true,
    passwordAsli
  );
  assertTest(
    "Login dengan tipe email boolean",
    "Status 400",
    `Status ${loginTipeKeliru.status}`,
    loginTipeKeliru.status === 400
  );

 const profilLogin =
  "data" in loginBenar ? loginBenar.data : undefined;

const hashTidakBocor =
  loginBenar.status === 200 &&
  profilLogin !== undefined &&
  !("passwordHash" in profilLogin) &&
  !("password" in profilLogin);

  assertTest(
    "Response tidak mengirim password atau hash",
    "Tanpa password dan hash",
    hashTidakBocor ? "Aman" : "Data sensitif ditemukan",
    hashTidakBocor
  );

  const hashBerbeda = await hashPassword(passwordAsli);
  assertTest(
    "Password sama menghasilkan salt/hash tersimpan berbeda",
    "Hash berbeda",
    passwordHash !== hashBerbeda ? "Hash berbeda" : "Hash sama",
    passwordHash !== hashBerbeda
  );

  console.log("\n==============================================================");
  console.log(" REKAPITULASI PENGUJIAN");
  console.log("==============================================================");

  const passCount = reports.filter((item) => item.status === "PASS").length;
  const failCount = reports.length - passCount;

  console.table(reports);
  console.log(`Total pengujian : ${reports.length}`);
  console.log(`Lulus (PASS)    : ${passCount}`);
  console.log(`Gagal (FAIL)    : ${failCount}`);
  console.log(
    `Persentase      : ${((passCount / reports.length) * 100).toFixed(2)}%`
  );

  if (failCount > 0) {
  throw new Error("Ada pengujian yang gagal.");
  }
}

runTests().catch((error: unknown) => {
  console.error("Terjadi kesalahan saat pengujian:", error);
throw error;
});
