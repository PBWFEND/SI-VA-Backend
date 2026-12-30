# Latihan Individu — Pertemuan 13 (§19)

Struktur dipisahkan secara jelas antara modul implementasi (`src/`) dan pengujian (`tests/`).

```text
Latihan-Individu/
├── README.md
├── src/
│   ├── determinism-runner.ts
│   └── latihan-helpers.ts
└── tests/
    ├── latihan-1-delete-buku.test.ts
    ├── latihan-2-filter-case-insensitive.test.ts
    ├── latihan-3-assertion-code.test.ts
    ├── latihan-4-judul-101.test.ts
    ├── latihan-5-mutasi-stok.test.ts
    └── latihan-6-determinisme.test.ts
```

## Menjalankan Seluruh Latihan
```bash
node --test --experimental-strip-types tests/latihan-*.test.ts
```
