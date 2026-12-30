export interface BukuPayload {
  judul: string;
  penulis: string;
  stok: number;
}

export const validasiBukuBaru = (body: unknown): { data?: BukuPayload; details: string[] } => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { details: ["Body harus berupa objek JSON"] };
  }
  const r = body as Record<string, unknown>;
  const details: string[] = [];

  if (typeof r.judul !== "string" || r.judul.trim().length < 3 || r.judul.trim().length > 100) {
    details.push("Field 'judul' harus berupa teks 3..100 karakter");
  }
  if (typeof r.penulis !== "string" || r.penulis.trim().length < 2) {
    details.push("Field 'penulis' harus berupa teks minimal 2 karakter");
  }
  if (typeof r.stok !== "number" || !Number.isInteger(r.stok) || r.stok < 0) {
    details.push("Field 'stok' harus berupa bilangan bulat >= 0");
  }

  if (details.length > 0) return { details };
  return {
    details: [],
    data: {
      judul: (r.judul as string).trim(),
      penulis: (r.penulis as string).trim(),
      stok: r.stok as number,
    },
  };
};
