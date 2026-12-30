# Latihan Individu — Pertemuan 14 (§19)

Struktur dipisahkan secara jelas antara modul implementasi (`src/`) dan pengujian (`tests/`).

```text
Latihan-Individu/
├── README.md
├── src/
│   └── contract-check.ts
└── tests/
    ├── latihan-1-penerbit-opsional.test.ts
    ├── latihan-2-status-429.test.ts
    ├── latihan-3-respons-error-internal.test.ts
    ├── latihan-4-drift-maxlength.test.ts
    ├── latihan-5-client-dua-kali.test.ts
    └── latihan-6-delete-spec.test.ts
```

## Menjalankan Seluruh Latihan
```bash
node --test --experimental-strip-types tests/latihan-*.test.ts
```
