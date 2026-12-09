import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

export const SUNSCREEN_META: BedahMeta = {
  judul: 'Sunscreen: Kenapa Wajib Dipakai Setiap Hari?',
  no_katalog: 10,
  kategori: 'Kesehatan',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'sunscreen',
};

export const SUNSCREEN_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: '80% PENUAAN DARI UV',
    subtext: 'Bukan usia, tapi radiasi',
    voiceover:
      'Delapan puluh persen penuaan kulit berasal dari radiasi UV, bukan usia. Tapi banyak yang kira sunscreen cuma buat liburan ke pantai.',
    audio_file: 'audio/sunscreen/s01.mp3',
    icon: '☀️',
    sfx: 'whoosh',
    visual: {
      component: 'BigNumber',
      props: {value: '80%', unit: 'penuaan kulit dari UV'},
    },
  },
  {
    id: 's02',
    scene_type: 'masalah',
    text: 'DI DALAM RUANGAN JUGA KENA',
    subtext: 'UV A tembus kaca & awan',
    voiceover:
      'Masalahnya, UV A tembus kaca jendela dan awan. Di kantor, di mobil, di rumah — kulit tetap kena radiasi. Tanpa sunscreen, kerusakan tumpuk tiap hari.',
    audio_file: 'audio/sunscreen/s02.mp3',
    icon: '🏠',
    sfx: 'pop',
    visual: {
      component: 'PartLabel',
      props: {label: 'Jendela', highlight: 'UV A', caption: 'UV A tembus kaca'},
    },
  },
  {
    id: 's03',
    scene_type: 'bagian_1',
    text: 'UV A = PENUAAN, UV B = BAKAR',
    subtext: 'Spektrum beda, bahaya beda',
    voiceover:
      'UV B panjang gelombang pendek, bakar lapisan atas kulit — sunburn. UV A panjang gelombang lebih panjang, tembus ke dermis, hancurkan kolagen & elastin — wrinkles & hyperpigmentation. Keduanya karsinogen.',
    audio_file: 'audio/sunscreen/s03.mp3',
    icon: '🌈',
    sfx: 'tick',
    visual: {
      component: 'Compare',
      props: {a: 'UV B (bakaran permukaan)', b: 'UV A (penuaan dalam)'},
    },
  },
  {
    id: 's04',
    scene_type: 'bagian_2',
    text: 'SPF = UV B, PA = UV A',
    subtext: 'SPF 30 = 97% blok UV B, PA++++ = paling kuat',
    voiceover:
      'SPF berarti proteksi UV B. SPF 30 blok 97%, SPF 50 blok 98% — bedanya cuma 1%. PA rating (PA+ sampai PA++++) ukuran proteksi UV A. Pilih minimal SPF 30 PA+++.',
    audio_file: 'audio/sunscreen/s04.mp3',
    icon: '🔢',
    sfx: 'tick',
    visual: {
      component: 'BigNumber',
      props: {value: 'SPF 30', unit: '= 97% blok UV B'},
    },
  },
  {
    id: 's05',
    scene_type: 'bagian_3',
    text: '2 MG/CM² = 2 JARI UNTUK WAJAH',
    subtext: 'Kurang dosis = proteksi turun drastis',
    voiceover:
      'Standar lab pakai 2 mg per cm². Buat wajah sekitar 2 jari (telunjuk & tengah) penuh. Kalau setengah dosis, SPF 30 jadi akar kuadratnya — sekitar SPF 5 doang. Reapply tiap 2 jam, atau setelah keringat/berenang.',
    audio_file: 'audio/sunscreen/s05.mp3',
    icon: '📏',
    sfx: 'pop',
    visual: {
      component: 'PartLabel',
      props: {label: '2 jari sunscreen', highlight: '2 mg/cm²', caption: 'Dosis standar wajah'},
    },
  },
  {
    id: 's06',
    scene_type: 'bagian_4',
    text: 'MINERAL = TUMBAL, KIMIA = SERAP',
    subtext: 'ZnO/TiO2 vs avobenzone/octinoxate',
    voiceover:
      'Mineral (ZnO, TiO2) duduk di atas kulit, memantulkan UV — cocok sensitif, tapi bisa white cast. Kimia (avobenzone, octinoxate, bemotrizinol) menyerap UV, ringan, tapi bisa iritasi & degradasi lebih cepat. Hybrid = best of both.',
    audio_file: 'audio/sunscreen/s06.mp3',
    icon: '⚗️',
    sfx: 'whoosh',
    visual: {
      component: 'Compare',
      props: {a: 'Mineral (pantul, cocok sensitif)', b: 'Kimia (serap, ringan)'},
    },
  },
  {
    id: 's07',
    scene_type: 'kenapa_penting',
    text: 'SUNSCREEN = INVESTASI TERMURAH',
    subtext: 'Cegah sekarang, jangan perbaiki nanti',
    voiceover:
      'Jadi sunscreen: cegah UV A (penuaan) & UV B (bakaran), pakai SPF 30+ PA+++, dosis 2 jari, reapply 2 jam. Investasi termurah buat kulit seumur hidup. Jangan nunggu kerusakan baru panik.',
    audio_file: 'audio/sunscreen/s07.mp3',
    icon: '💡',
    sfx: 'tick',
    visual: {
      component: 'Checklist',
      props: {
        items: ['Blok UV A & B', 'SPF 30+ PA+++', '2 jari dosis penuh', 'Reapply 2 jam'],
      },
    },
  },
  {
    id: 's08',
    scene_type: 'pilihan_kita',
    text: 'PILIHAN KITA: HYBRID SPF 50 PA++++',
    subtext: 'Ringan, no white cast, aman sensitif',
    voiceover:
      'Pilihan kita: sunscreen hybrid SPF 50 PA++++, pakai bemotrizinol + ZnO nano. Ringan, no white cast, aman buat kulit sensitif & jerawat. Harga kisaran Rp 120 ribu – Rp 180 ribu per 50 ml. Cek link di deskripsi.',
    audio_file: 'audio/sunscreen/s08.mp3',
    icon: '🛒',
    sfx: 'pop',
    visual: {
      component: 'ProductCard',
      props: {
        nama: 'Sunscreen Hybrid SPF 50 PA++++',
        harga_kisaran: 'Rp 120 rb – Rp 180 rb',
        kelebihan: ['Ringan, no white cast', 'Aman sensitif & jerawat', 'Broad spectrum UV A+B'],
        kekurangan: ['Perlu reapply ketat', 'Harga sedikit lebih mahal'],
      },
    },
  },
  {
    id: 's09',
    scene_type: 'cta_disclaimer',
    text: 'PAKAI SETIAP HARI, BUKAN CUMA LIBURAN',
    subtext: 'Cek link & konsultasi dokter kulit',
    voiceover:
      'Cek pilihan kita di link. Disclaimer: ini bukan saran medis. Kulit tiap orang beda, konsultasi dokter kulit kalau punya kondisi khusus. Harganya sama buat kamu, kami dapat komisi kecil.',
    audio_file: 'audio/sunscreen/s09.mp3',
    icon: '📌',
    sfx: 'none',
    visual: {
      component: 'Disclaimer',
      props: {
        text: 'Bukan saran medis. Konsultasi dokter kulit. Harganya sama buat kamu, kami dapat komisi kecil.',
      },
    },
  },
];

export const SUNSCREEN_PILIHAN: PilihanKita[] = [
  {
    nama: 'Sunscreen Hybrid SPF 50 PA++++ (bemotrizinol + ZnO nano)',
    harga_kisaran: 'Rp 120 rb – Rp 180 rb / 50 ml',
    tanggal_cek_harga: '2026-11-12',
    kelebihan: ['Ringan, no white cast', 'Aman sensitif & jerawat', 'Broad spectrum UV A+B', 'Water resistant 80 min'],
    kekurangan: ['Perlu reapply ketat tiap 2 jam', 'Harga sedikit lebih mahal dari chemical only'],
    link_shopee: '',
  },
];