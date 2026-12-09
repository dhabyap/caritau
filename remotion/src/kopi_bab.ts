import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

export const KOPI_BAB_META: BedahMeta = {
  judul: 'Kenapa Kopi Bikin Mau BAB?',
  no_katalog: 10,
  kategori: 'Kesehatan',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'kopi-bab',
};

export const KOPI_BAB_BEATS: BedahBeat[] = [
  {
    "id": "s01",
    "scene_type": "hook",
    "text": "75% MINUM KOPI",
    "subtext": "30% LANGSUNG PENGEN BAB",
    "voiceover": "Gue mau nanya. Kenapa tiap kali lo minum kopi, kaki lo rasanya pengen jalan ke toilet? Riset bilang, tiga puluh persen orang ngalamin ini. Kok bisa ya?",
    "icon": "â˜•",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s01.mp3",
    "visual": {
      "component": "BigNumber",
      "props": {}
    },
  },
  {
    "id": "s02",
    "scene_type": "masalah",
    "text": "BUKAN CAKAP KAFEIN DOANG",
    "subtext": "Ada 3 mekanisme bersamaan",
    "voiceover": "Jadi gini. Bukan cuma kafein. Ada tiga mekanisme yang jalan bareng: asam klorogenik, hormon gastrin, dan refleks gastrokolik. Kafein cuma pemain cadangan, bukan yang utama.",
    "icon": "ðŸ¤”",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s02.mp3",
    "visual": {
      "component": "PartLabel",
      "props": {}
    },
  },
  {
    "id": "s03",
    "scene_type": "bagian_1",
    "text": "ASAM KLOROGENIK",
    "subtext": "Meningkatkan asam lambung & motilitas usus",
    "voiceover": "Pertama, asam klorogenik. Ini komponen utama di kopi. Dia bikin lambung produksi asam lebih banyak, sekaligus ngaduk-usik usus. Satu cangkir aja isinya 70 sampai 350 miligram.",
    "icon": "ðŸ§ª",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s03.mp3",
  },
  {
    "id": "s04",
    "scene_type": "bagian_2",
    "text": "GASTRIN + REFLEKS**",
    "subtext": "Lambung sinyal ke usus besar: Bersih-bersih!",
    "voiceover": "Kedua, refleks gastrokolik. Kopi bikin lambung rilis hormon gastrin. Hormon ini ngasih sinyal ke usus besar: Siapin tempat, ada makanan masuk. Prosesnya cepet, cuma empat menit.",
    "icon": "ðŸ“¡",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s04.mp3",
    "visual": {
      "component": "PartLabel",
      "props": {}
    },
  },
  {
    "id": "s05",
    "scene_type": "bagian_3",
    "text": "KAFEIN = PEMBANTU**",
    "subtext": "Blok adenosine â†’ kontraksi usus lebih kuat",
    "voiceover": "Ketiga, kafein. Dia ngeblokir reseptor adenosin di usus. Efeknya, kontraksi usus jadi lebih kuat. Tapi percayaa, kopi decaf tetep bikin efek yang sama. Berarti kafein bukan biang kerusaknya.",
    "icon": "âš¡",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s05.mp3",
    "visual": {
      "component": "Checklist",
      "props": {}
    },
  },
  {
    "id": "s06",
    "scene_type": "bagian_4",
    "text": "BUKAN SEMUA ORANG**",
    "subtext": "Genetik + kebiasaan + kondisi lambung",
    "voiceover": "Tapi kenapa ada yang nggak ngalamin? Genetika, toleransi, sama kondisi lambung. Kalau punya IBS atau GERD, tubuhnya 3x lebih sensitif. Jadi wajar efeknya beda tiap orang.",
    "icon": "ðŸ‘¥",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s06.mp3",
  },
  {
    "id": "s07",
    "scene_type": "kenapa_penting",
    "text": "KOPI = TRIGGER ALAMI**",
    "subtext": "Bukan obat, tapi bisa dibikin teman rutinitas",
    "voiceover": "Intinya, kopi itu trigger alami. Bukan obat, tapi efeknya nyata. Kalau lo mau bikin rutinitas BAB pagi, kopi bisa jadi penopang. Kalau nggak, ya anggap aja minuman biasa.",
    "icon": "ðŸ’¡",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s07.mp3",
    "visual": {
      "component": "Checklist",
      "props": {}
    },
  },
  {
    "id": "s08",
    "scene_type": "pilihan_kita",
    "text": "TIPS AMAN MINUM KOPI**",
    "subtext": "Timing, tipe kopi, kondisi tubuh",
    "voiceover": "Mau aman? Minum setelah 30 menit makan biar lambung nggak kaget. Pilih dark roast, soalnya asam klorogeniknya lebih rendah. Jangan minum kopi kosong kalau punya GERD. Kalau sembelit parah, jangan andal kopi, cek dokter.",
    "icon": "ðŸ›’",
    "sfx": "none",
    "scene_visual": "kopi",
    "audio_file": "audio/s08.mp3",
    "visual": {
      "component": "ProductCard",
      "props": {}
    },
  },
  {
    "id": "s09",
    "scene_type": "cta_disclaimer",
    "text": "MINUM KOPI BIJAK**",
    "subtext": "Dengarkan tubuh, bukan tren",
    "voiceover": "Link tips lengkap ada di bawah. Disclaimer: ini edukasi, bukan nasihat medis. Kalau punya GERD, IBS, atau masalah pencernaan, konsultasi dokter dulu ya.",
    "icon": "ðŸ“Œ",
    "sfx": "none",
    "audio_file": "audio/s09.mp3",
    "visual": {
      "component": "Disclaimer",
      "props": {}
    },
  }
];

export const KOPI_BAB_PILIHAN: PilihanKita[] = [
  {
    nama: 'Tips Aman',
    harga_kisaran: 'Gratis',
    tanggal_cek_harga: '2026-11-08',
    kelebihan: ['Makan pake nasi/santan', 'Jangan kontes level pedas'],
    kekurangan: ['Butuh disiplin sendiri'],
    link_shopee: '',
  },
];
