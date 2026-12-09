import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

export const MAKANAN_PEDAS_META: BedahMeta = {
  judul: 'Kenapa Makanan Pedas Bikin Ketagihan?',
  no_katalog: 9,
  kategori: 'Neurosains / Gaya Hidup',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'makanan-pedas',
};

export const MAKANAN_PEDAS_BEATS: BedahBeat[] = [
  {
    "id": "s01",
    "scene_type": "hook",
    "text": "2,5 MILIAR ORANG",
    "subtext": "** Makan pedas setiap hari",
    "voiceover": "Dua setengah miliar orang di dunia makan pedas setiap hari. Kenapa kita suka makanan yang beneran nyakit? Gue mikir ini bukan cuma soal selera...",
    "icon": "chili",
    "sfx": "whoosh",
    "audio_file": "audio/s01.mp3",
    "visual": {
      "component": "BigNumber",
      "props": {}
    },
  },
  {
    "id": "s02",
    "scene_type": "masalah",
    "text": "BUKAN SELERA",
    "subtext": "** Tapi reaksi nyeri palsu",
    "voiceover": "Nah, ini keynya: pedas itu BUKAN rasa. Pedas itu NYERI. Capsaicin di cabai nge-hack reseptor panas di lidahmu, bikin otak mikir lidahmu kebakaran. Padahal nggak ada api apa-apa.",
    "icon": "chili",
    "sfx": "pop",
    "audio_file": "audio/s02.mp3",
    "visual": {
      "component": "PartLabel",
      "props": {}
    },
  },
  {
    "id": "s03",
    "scene_type": "bagian_1",
    "text": "TRPV1: RESEPTOR PANAS",
    "subtext": "** Target capsaicin di lidah",
    "voiceover": "Pertama, kita kenalin TRPV1. Dia reseptor yang tugasnya deteksi suhu di atas 43 derajat celcius â€” kayak sensor 'waspada panas'. Capsaicin pas banget di sini, kaya kunci di kunci. Otak langsung dapet sinyal: LIDAH KEBAKARAN!",
    "icon": "chili",
    "sfx": "tick",
    "audio_file": "audio/s03.mp3",
  },
  {
    "id": "s04",
    "scene_type": "bagian_2",
    "text": "OTAK RELEASE DOPAMIN",
    "subtext": "** Painkiller alami + reward",
    "voiceover": "Otak panik dapet sinyal nyeri. Dia release endorfin buat mati-in rasa sakit, SAMA DOPAMIN buat reward. Kombinasi nyeri + kesenangan ini yang bikin ketagihan. Ilmuwan sebut 'benign masochism' â€” ngejar sensasi bahaya yang aman.",
    "icon": "chili",
    "sfx": "tick",
    "audio_file": "audio/s04.mp3",
  },
  {
    "id": "s05",
    "scene_type": "bagian_3",
    "text": "TOLERANSI BERTAMBAH",
    "subtext": "** Butuh cabai lebih banyak",
    "voiceover": "Tapi ada jebaknya. TRPV1 kalau kepanjangan di-stimulasi capsaicin, jadi DESENSITISASI. Makin lama makan pedas, makin tinggi ambang batasnya. Dulu 1 cabai rawit udah nangis, sekarang 10 biji cuma 'biasa aja'. Itu toleransi fisik, bukan selera yang berubah.",
    "icon": "chili",
    "sfx": "pop",
    "audio_file": "audio/s05.mp3",
  },
  {
    "id": "s06",
    "scene_type": "bagian_4",
    "text": "GENETIK + BUDAYA",
    "subtext": "** Variasi gen TRPV1 & identitas",
    "voiceover": "Kenapa ada orang nggak tahan pedas sama sekali? Genetik. Variasi gen TRPV1 bikin sensitivitas beda hingga 100x. Tapi budaya juga mainin: di Indonesia, Korea, Meksiko, Sichuan â€” pedas jadi identitas. Makan bareng sambil nangis-nangis pedas = bonding sosial.",
    "icon": "chili",
    "sfx": "whoosh",
    "audio_file": "audio/s06.mp3",
  },
  {
    "id": "s07",
    "scene_type": "kenapa_penting",
    "text": "MANAFAAT vs RISIKO",
    "subtext": "** Metabolisme, anti-inflamasi, tapi hati-hati gastritis",
    "voiceover": "Lalu, pedas itu jahat? Nggak selamanya. Capsaicin naikkan metabolisme 5-10%, anti-inflamasi, bahkan dikaji buat terapi nyeri kronis. Tapi kalau kelebihan â€” gastritis, asam lambung naik, diare. Kuncinya: tau batas tubuh sendiri.",
    "icon": "chili",
    "sfx": "tick",
    "audio_file": "audio/s07.mp3",
    "visual": {
      "component": "Checklist",
      "props": {}
    },
  },
  {
    "id": "s08",
    "scene_type": "pilihan_kita",
    "text": "TIPS AMAN MAKAN PEDAS",
    "subtext": "** Santap, jadiin ritual, bukan kontes",
    "voiceover": "Mau makan pedas seumur hidup? Triknya: makan pake nasi/santan (lemak binding capsaicin), jangan kontes siapa paling tahan, dan stop kalau perut udah minta ampun. Pedas itu buat dinikmati, bukan buat buktiin keberanian.",
    "icon": "chili",
    "sfx": "pop",
    "audio_file": "audio/s08.mp3",
    "visual": {
      "component": "ProductCard",
      "props": {}
    },
  },
  {
    "id": "s09",
    "scene_type": "cta_disclaimer",
    "text": "MAKAN PEDAS BIJAK",
    "subtext": "** Dengarkan tubuh, bukan ego",
    "voiceover": "Link tips lengkap ada di bawah. Disclaimer: konten ini edukasi, bukan nasihat medis. Kalau punya riwayat maag/GERD, konsultasi dulu ke dokter sebelum ngejar level pedas ekstrem.",
    "icon": "chili",
    "sfx": "none",
    "audio_file": "audio/s09.mp3",
    "visual": {
      "component": "Disclaimer",
      "props": {}
    },
  }
];

export const MAKANAN_PEDAS_PILIHAN: PilihanKita[] = [
  {
    nama: 'Tips Aman',
    harga_kisaran: 'Gratis',
    tanggal_cek_harga: '2026-11-08',
    kelebihan: ['Makan pake nasi/santan', 'Jangan kontes level pedas'],
    kekurangan: ['Butuh disiplin sendiri'],
    link_shopee: '',
  },
];
