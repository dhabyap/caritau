# AGENTS.md - bedah-kitabedah

Aturan untuk AI agent (dan manusia) saat bekerja di project ini.

## 1. Konteks

Project untuk bikin video edukasi "bedah": benda sehari-hari dibedah (titik/angka/teori + aksi), gaya kitabedah (kitabedah.id). Output: MP4 vertikal 1080x1920 via Remotion. Project ini adalah lanjutan dari pattern ngontennih-bot; jangan perlu membaca semua folder untuk mengerti.

## 2. Struktur (peta)

```
bedah-kitabedah/
├── AGENTS.md            # aturan ini
├── README.md
├── konten/              # sumber topik (markdown). Format: TEMPLATE-NASKAH.md
└── remotion/
    ├── package.json
    ├── tsconfig.json
    ├── remotion.config.ts
    └── src/
        ├── index.ts
        ├── Root.tsx
        ├── Composition.tsx
        ├── Shorts.tsx
        ├── bedah.tsx / crypto.ts / kacamata.ts / kopi_bab.ts / makanan_pedas.ts / pedas.ts / sunscreen.ts
        # data per topik: type Meta + beats + PILIHAN
```

## 3. Aturan konten (wajib)

- Bahasa gaul Indonesia, kata sehari-hari; istilah langsung dijelaskan dalam satu kalimat.
- Hook: "Kok ..." + pertanyaan.
- Susunan: "Yang kita bedah" -> angka (teori + aksi) -> "Kenapa penting".
- Klaim angka wajib berasal dari sumber; label sumber: RESMI / DARI MEDIA / DIMODELKAN.
- Video: 10 beat, satu narator, 1080x1920, 30 fps.

## 4. Workflow topik baru

1. Tambah `konten/<topik>.md` (template: `konten/TEMPLATE-NASKAH.md`).
2. Tambah `remotion/src/<topik>.ts` (type Meta + beats + PILIHAN).
3. Root.tsx: import topik + daftar komposisi.
4. Render: dari folder `remotion/`, `npx remotion render src/index.ts Shorts out/<topik>.mp4` (cek `package.json` scripts untuk command tepat), atau `npx remotion studio` untuk preview.

## 5. Aturan AI agent

- Baca AGENTS.md dulu; jangan perlu baca semua folder.
- Jangan ubah struktur/folder tanpa arahan.
- Jangan ubah `konten/` atau `src/<topik>.ts` tanpa konfirmasi user.
- Verifikasi: render satu komposisi sebelum lanjut.
- Jangan push ke GitHub tanpa perintah.

## 6. Konteks

Project lokal; bot/CLI bukan bagian.
