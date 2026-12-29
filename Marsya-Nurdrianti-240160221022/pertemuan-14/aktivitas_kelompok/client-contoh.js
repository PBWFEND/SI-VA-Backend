/**
 * Contoh client sederhana berdasarkan openapi.yaml.
 * Jalankan backend terlebih dahulu pada http://localhost:3000.
 *
 * Contoh ini menjalankan GET daftar dan GET detail.
 * POST/PATCH/DELETE tersedia sebagai fungsi agar dapat dipanggil sesuai kebutuhan.
 * DELETE tidak dipanggil otomatis agar data tidak terhapus tanpa sengaja.
 */

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const ABSENSI_ID = Number(process.env.ABSENSI_ID ?? 1);

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  // 204 No Content tidak mempunyai response body.
  if (response.status === 204) {
    return { status: response.status, data: null };
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.message ?? `HTTP ${response.status}`;
    throw new Error(`${message} (status ${response.status}, code ${body?.code ?? "unknown"})`);
  }

  return { status: response.status, data: body };
}

async function getDaftarAbsensi() {
  const result = await request("/api/absensi?status=Hadir");
  console.log("Daftar absensi:", result.data);
}

async function getDetailAbsensi(id) {
  const result = await request(`/api/absensi/${id}`);
  console.log("Detail absensi:", result.data);
}

async function buatAbsensi(payload) {
  return request("/api/absensi", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function perbaruiStatus(id, status) {
  return request(`/api/absensi/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

async function hapusAbsensi(id) {
  return request(`/api/absensi/${id}`, { method: "DELETE" });
}

async function main() {
  try {
    await getDaftarAbsensi();
    await getDetailAbsensi(ABSENSI_ID);

    // Contoh pemanggilan operasi tulis (aktifkan sesuai kebutuhan):
    // const dibuat = await buatAbsensi({
    //   nim: "990000099",
    //   namaMahasiswa: "Mahasiswa Client",
    //   tanggal: "2026-12-20",
    //   status: "Hadir"
    // });
    // console.log("Hasil POST:", dibuat);

    // const diperbarui = await perbaruiStatus(ABSENSI_ID, "Izin");
    // console.log("Hasil PATCH:", diperbarui);

    // const dihapus = await hapusAbsensi(ABSENSI_ID);
    // console.log("Hasil DELETE:", dihapus); // status 204, tanpa body
  } catch (error) {
    console.error("Permintaan API gagal:", error.message);
  }
}

main();
