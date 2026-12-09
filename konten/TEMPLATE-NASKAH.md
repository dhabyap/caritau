# TEMPLATE NASKAH "BEDAH" v2 — Shorts Vertikal (pipeline otomatis, gratis)

Konsep: [kitabedah.id](https://kitabedah.id/) — "Anatomi produk. Benda sehari-hari dibedah, dijelasin pakai kata sehari-hari."

**Pola inti:** Hook spesifik + angka → Bedah 3–5 bagian → Data + sumber tiap bagian → Kenapa penting → Pilihan → Disclaimer.

**Format video:** 1080×1920, 30 fps, target 30–45 detik (maks 60 detik biar tetap Shorts).

---

## 0. PIPELINE (semua gratis, jalan di CLI)

```
topik → [LLM CLI] naskah.json → [zod validate] → [verifikasi sumber manual]
      → [TTS] voice per scene (.mp3) → [ffprobe] durasi → [timestamp kata]
      → [Remotion render] → [ffmpeg] mix BGM → final.mp4
```

| Tahap | Pilihan gratis | Catatan |
|-------|----------------|---------|
| Tulis naskah | Gemini CLI (free tier), Ollama lokal, Claude Code | Pakai prompt di bagian 7 |
| Voice-over (pengganti ElevenLabs) | `edge-tts` (suara `id-ID-ArdiNeural` / `id-ID-GadisNeural`), Piper | Gratis, tanpa API key. Kualitas bagus, tapi kurang ekspresif dibanding ElevenLabs |
| Timestamp kata (karaoke caption) | `edge-tts --write-subtitles`, atau `faster-whisper` / `whisper.cpp` | Cek versi edge-tts: kalau cuma per kalimat, pakai whisper buat per kata |
| Render | Remotion | Durasi scene diambil dari audio, bukan angka tetap |
| BGM + SFX | ffmpeg + musik bebas royalti (YouTube Audio Library, Pixabay) | Volume BGM −18 s/d −22 dB di bawah suara |

Contoh TTS:

```bash
edge-tts --voice id-ID-ArdiNeural --rate=+8% \
  --text "Kulkas sama ukuran, kok tagihannya bengkak?" \
  --write-media out/s01.mp3 --write-subtitles out/s01.vtt

ffprobe -v error -show_entries format=duration -of csv=p=0 out/s01.mp3
```

---

## 1. HEADER (isi dulu sebelum scene)

- **judul:** maks 50 char
- **no_katalog:** misal 08
- **kategori:** Dapur / Rumah / Listrik / Motor / Kesehatan / Lainnya
- **ikon_utama:** 1 emoji
- **hook:** pertanyaan spesifik + angka, maks 60 char
  - Contoh: "Kata polisi maling cuma butuh 5 detik: mana yang bikin motormu nggak kebawa?"
- **subtext_hook:** 1 kalimat, maks 50 char
- **cta:** misal "Cek pilihan kita ↓"
- **voice:** id suara TTS (misal `id-ID-ArdiNeural`) + rate
- **bgm:** nama file + volume
- **publish:** judul upload, deskripsi, 3–5 hashtag, teks cover/thumbnail
- **target_durasi_detik:** 30–45

---

## 2. STRUKTUR SCENE (8–12 scene)

| # | Scene | Fungsi | Narasi |
|---|-------|--------|--------|
| 1 | **HOOK** | Pertanyaan + angka spesifik | 8–12 kata |
| 2 | **MASALAH** | Apa yang nggak nyambung / aneh | 8–14 kata |
| 3–6 | **BAGIAN 1–4** | Satu bagian = satu fakta + sumber | 10–16 kata |
| 7 | **BAGIAN 5 (opsional)** | Bagian kelima | 10–16 kata |
| 8 | **KENAPA PENTING** | Kesimpulan tegas, 1 kalimat | 8–12 kata |
| 9 | **PILIHAN KITA** | Produk + harga + catatan jujur | 12–18 kata |
| 10 | **CTA + DISCLAIMER** | Penutup + transparansi afiliasi | 12–18 kata |

### Aturan durasi (diubah dari v1)

v1 memakai 90 frame tetap per scene, padahal narasi 2 caption × 60 char (~20 kata) butuh ±7 detik, bukan 3. Di v2 durasi **mengikuti audio**:

```
duration_frames = ceil(durasi_audio_detik × fps) + 12   // 12 frame jeda napas
minimum         = 60 frame
```

Patokan TTS Indonesia: ±2,5–3 kata/detik. Total semua scene harus 30–45 detik. Kalau lebih, potong bagian 4–5 dulu.

---

## 3. FORMAT PER SCENE (markdown, buat dibaca manusia)

```
### Scene N — [JUDUL SCENE, maks 4 kata UPPERCASE]

- **Icon:** emoji
- **Text:** maks 4 kata UPPERCASE (headline besar di layar)
- **Subtext:** maks 50 char
- **Voiceover:** kalimat utuh yang diucapkan (ini yang dikirim ke TTS)
- **Data/Sumber:** angka + satuan + nama sumber + URL + tahun
- **Visual:** komponen + isinya (lihat daftar di bagian 5)
- **SFX:** whoosh / pop / tick / none
```

Caption di layar **bukan** ditulis manual: diturunkan dari `voiceover` + timestamp kata, ditampilkan 3–5 kata sekali muncul, kata aktif di-highlight.

---

## 4. RULES

### Hook (Scene 1)
- Wajib: angka spesifik, pertentangan, atau "kok bisa?"
- Contoh: "Kulkas sama ukuran, kok ada yang tagihannya bengkak?"
- Dilarang: hook generik ("Tahukah kamu?"), hook tanpa angka/konteks.
- Hook harus kebaca dan kedengar dalam 2 detik pertama.

### Bedah Bagian (Scene 3–7)
- Tiap bagian wajib: nama bagian + 1 fakta/data + sumber.
- Data boleh: uji lab, tanggal, ukuran, harga, hasil test.
- Dilarang: klaim tanpa sumber ("Menurut para ahli...").
- **Wajib ada `sumber_url`.** Contoh angka/sumber di template ini hanya ilustrasi; LLM sering mengarang sumber, jadi **buka tiap URL dan cek manual** sebelum render.

### Kenapa Penting (Scene 8)
- 1 kalimat tegas, tanpa basa-basi.

### Pilihan Kita (Scene 9)
- Produk spesifik, nama brand, kisaran harga, kelebihan + kekurangan jujur.
- Harga bisa berubah: tulis "kisaran" dan tanggal cek.

### Disclaimer (Scene 10)
- Transparan: "Merek nggak bisa bayar buat masuk pilihan. Harganya sama buat kamu, kami dapat komisi kecil."
- Taruh juga di deskripsi upload.

### General
- Tone sehari-hari, konkret, angka jelas.
- Text utama maks 4 kata per scene.
- Satu scene = satu ide.
- Tulis angka seperti diucapkan di `voiceover` ("lima setengah milimeter", bukan "5,5 mm"), biar TTS tidak salah baca. Angka bentuk numerik tetap dipakai di `text` layar.

---

## 5. OUTPUT: JSON BEATS (valid, divalidasi zod)

```json
{
  "meta": {
    "judul": "Gembok Motor: Mana yang Beneran Aman?",
    "no_katalog": 8,
    "kategori": "Motor",
    "fps": 30,
    "voice": { "engine": "edge-tts", "id": "id-ID-ArdiNeural", "rate": "+8%" },
    "bgm": { "file": "bgm/calm.mp3", "volume_db": -20 },
    "publish": {
      "title": "Gembok motor dibedah: 4 bagian yang menentukan",
      "description": "...",
      "hashtags": ["#bedah", "#motor", "#tips"],
      "cover_text": "GEMBOK MOTOR"
    }
  },
  "beats": [
    {
      "id": "s01",
      "scene_type": "hook",
      "text": "5 DETIK DOANG",
      "subtext": "Segitu waktu maling bobol setang",
      "voiceover": "Kata polisi, maling cuma butuh lima detik. Mana yang bikin motormu aman?",
      "sources": [
        { "klaim": "...", "nama": "...", "url": "https://...", "tahun": 2025, "terverifikasi": false }
      ],
      "visual": { "component": "BigNumber", "props": { "value": "5", "unit": "detik" } },
      "sfx": "whoosh",
      "icon": "🔒"
    }
  ],
  "pilihan_kita": [
    {
      "nama": "Brand Produk X",
      "harga_kisaran": "Rp48 rb – Rp108 rb",
      "tanggal_cek_harga": "2026-11-07",
      "kelebihan": ["..."],
      "kekurangan": ["..."],
      "link_shopee": "https://shopee.co.id/..."
    }
  ]
}
```

Catatan field:

| Field | Diisi oleh | Fungsi |
|-------|-----------|--------|
| `voiceover` | LLM | Teks ke TTS, sekaligus sumber caption |
| `duration_frames` | **pipeline** (bukan LLM) | Dihitung dari durasi audio |
| `audio_file`, `words[]` | **pipeline** | Hasil TTS + timestamp kata |
| `sources[].terverifikasi` | manusia | Harus `true` semua sebelum render |
| `visual.component` | LLM, pilih dari daftar | `BigNumber`, `PartLabel` (bagian + panah), `Compare` (A vs B), `Checklist`, `ProductCard`, `Disclaimer` |

Dengan `visual` berupa komponen + props, Remotion tinggal memetakan ke komponen React. LLM tidak perlu menulis kode.

### Hook Remotion (inti)

- Tentukan `calculateMetadata` di Composition: baca `beats[].audio_duration`, jumlahkan jadi `durationInFrames` total.
- Tiap scene pakai `<Sequence from={...} durationInFrames={...}>`, dengan audio scene di dalamnya.
- Caption: render dari `words[]` (start/end tiap kata) dengan highlight kata aktif.

---

## 6. CHECKLIST SEBELUM RENDER

- [ ] Header + meta + publish terisi
- [ ] Scene 1 = hook spesifik + angka, ≤ 2 detik terbaca
- [ ] Scene bedah: tiap bagian punya `sources` dengan URL
- [ ] **Semua `terverifikasi: true`** (sudah dibuka & dicek manual)
- [ ] Scene 8 = 1 kalimat tegas
- [ ] Scene 9 = produk, harga kisaran + tanggal cek, kelebihan + kekurangan
- [ ] Scene 10 = disclaimer afiliasi
- [ ] Voiceover: angka ditulis seperti diucapkan, tiap scene 8–18 kata
- [ ] Total durasi hasil audio 30–45 detik (maks 60)
- [ ] Text utama maks 4 kata
- [ ] JSON lolos validasi zod
- [ ] Tiap `visual.component` ada di engine
- [ ] Dengar hasil TTS sekali penuh (cek salah baca nama brand/angka)

---

## 7. PROMPT UNTUK LLM CLI (taruh di `prompts/naskah.md`)

```
Kamu penulis naskah Shorts gaya "Bedah" (anatomi produk sehari-hari).
Topik: {{topik}}

Keluarkan HANYA JSON sesuai schema di TEMPLATE-NASKAH-v2.md bagian 5.
Aturan:
- 8–10 scene, total narasi ±80–110 kata.
- Hook wajib mengandung angka spesifik atau pertentangan.
- Tiap scene bedah: 1 fakta + sources[] dengan url nyata.
  Kalau tidak yakin ada sumbernya, tulis "terverifikasi": false dan
  jangan mengarang angka. Lebih baik fakta lebih sedikit.
- voiceover: kata sehari-hari, angka ditulis seperti diucapkan.
- text layar maks 4 kata UPPERCASE.
- visual.component hanya dari: BigNumber, PartLabel, Compare, Checklist, ProductCard, Disclaimer.
- Jangan isi duration_frames, audio_file, words.
```

---

## 8. SOP PRODUKSI (setiap naskah baru, langsung siap render)

Ketika diminta membuat naskah untuk topik tertentu, eksekusi **SEMUA** langkah di bawah dalam satu sesi. Hasil akhir: file markdown terverifikasi + JSON siap pipeline.

### Langkah 1 — Riset & Verifikasi Source (DULU, sebelum menulis scene)
- Identifikasi 4–6 klaim/angka kunci yang akan dipakai di scene bedah.
- Untuk tiap klaim, cari sumber kredibel (Wikipedia, jurnal, lembaga resmi, uji lab).
- Buka URL-nya satu per satu, cek apakah angka/fakta cocok.
- Tulis di bagian "Data/Sumber" dengan: angka + satuan + nama sumber + URL + tahun.
- Tandai `terverifikasi: true` hanya jika URL sudah dibuka dan klaim dikonfirmasi.
- Untuk harga produk (scene pilihan kita): cek toko online / optik lokal, tulis tanggal cek. Jika belum bisa diverifikasi, tandai `false` dan sebutkan di catatan.

### Langkah 2 — Tulis Scene Sesuai Template
- Ikuti struktur 8–12 scene (HOOK, MASALAH, BAGIAN 1–4/5, KENAPA PENTING, PILIHAN KITA, CTA+DISCLAIMER).
- Tiap scene bedah: wajib punya `sources[]` dengan URL nyata.
- Voiceover: kata sehari-hari, angka ditulis seperti diucapkan.
- Text layar: maks 4 kata UPPERCASE.
- Visual: pilih komponen dari daftar `BigNumber, PartLabel, Compare, Checklist, ProductCard, Disclaimer`.

### Langkah 3 — Generate JSON Beats
- Susun JSON lengkap sesuai schema bagian 5.
- Isi `meta`, semua `beats`, `pilihan_kita`.
- Jangan isi `duration_frames`, `audio_file`, `words` (itu urusan pipeline).

### Langkah 4 — Simpan & Tandai Siap
- Simpan naskah di `konten/[topik].md` dengan struktur:
  - HEADER
  - STRUKTUR SCENE
  - Tiap SCENE
  - JSON BEATS
  - CHECKLIST SEBELUM RENDER (centang semua yang sudah dicek)
  - TABEL VERIFIKASI (list semua source + status terverifikasi)

### Aturan Dilarang
- ❌ Menulis klaim/data tanpa URL sumber.
- ❌ Mengarang angka — jika tidak yakin, tulis lebih sedikit fakta atau tandai `terverifikasi: false`.
- ❌ Lupa cek URL sebelum render.
- ❌ Menyerahkan naskah tanpa JSON + tabel verifikasi.

### Checklist Final Sebelum Serahkan Naskah
- [ ] Semua source sudah dibuka & dicek manual
- [ ] Semua `terverifikasi: true` (atau yang `false` sudah disebut dalam catatan)
- [ ] JSON valid sesuai schema
- [ ] Voiceover angka sudah ditulis seperti diucapkan
- [ ] Text layar maks 4 kata
- [ ] Tabel verifikasi ada di akhir file
