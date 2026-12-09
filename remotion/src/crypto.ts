import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

export const CRYPTO_META: BedahMeta = {
  judul: 'Crypto: Apa Sih Itu Benernya?',
  no_katalog: 9,
  kategori: 'Lainnya',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'crypto',
};

export const CRYPTO_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: '2,5 TRILIUN DOLAR',
    subtext: 'Total valuasi dunia crypto sekarang',
    voiceover:
      'Dua koma lima triliun dolar. Itu total dunia crypto sekarang. Dua puluh dua ribu delapan ratus enam puluh enam koin berbeda. Kok bisa sebesar itu?',
    audio_file: 'audio/crypto/s01.mp3',
    icon: '₿',
    sfx: 'whoosh',
    visual: {
      component: 'BigNumber',
      props: {value: '2,5 T', unit: 'dolar total market cap'},
    },
  },
  {
    id: 's02',
    scene_type: 'masalah',
    text: 'BUKAN ANGIN',
    subtext: 'Takut karena nggak paham, bukan crypto-nya',
    voiceover:
      'Masalahnya bukan crypto-nya. Banyak orang cuma denger kata fluktuatif atau scam, terus takut. Padahal dia jalan dengan teknologi nyata.',
    audio_file: 'audio/crypto/s02.mp3',
    icon: '🌫️',
    sfx: 'pop',
  },
  {
    id: 's03',
    scene_type: 'bagian_1',
    text: 'BLOCKCHAIN',
    subtext: 'Buku besar digital, nggak bisa diubah',
    voiceover:
      'Inti crypto itu blockchain. Buku besar digital, terbagi jadi blok-blok. Tiap blok nyambung ke blok sebelumnya pakai kode kriptografi. Mau ubah satu, seluruh rantai rusak.',
    audio_file: 'audio/crypto/s03.mp3',
    icon: '🧱',
    sfx: 'tick',
    visual: {
      component: 'BigNumber',
      props: {value: '2,5 T', unit: 'dolar total market cap'},
    },
  },
  {
    id: 's04',
    scene_type: 'bagian_2',
    text: 'SUPPLY TERBATAS',
    subtext: 'Bitcoin 21 juta koin maks',
    voiceover:
      'Bitcoin punya batas: dua puluh satu juta koin. Nggak bisa ditambah. Sekarang udah ada dua puluh juta di peredaran. Makin langka, makin kuat.',
    audio_file: 'audio/crypto/s04.mp3',
    icon: '🔒',
    sfx: 'tick',
    visual: {
      component: 'BigNumber',
      props: {value: '21 JUTA', unit: 'koin max, selamanya'},
    },
  },
  {
    id: 's05',
    scene_type: 'bagian_3',
    text: 'WALLET',
    subtext: 'Kunci pribadi = milikmu',
    voiceover:
      'Crypto disimpan di wallet, yang punya kunci pribadi. Kunci itu sama sekali milik kamu. Nggak ada bank yang pegang. Tapi kalau kunci hilang, ya selesai.',
    audio_file: 'audio/crypto/s05.mp3',
    icon: '🔑',
    sfx: 'pop',
    visual: {
      component: 'PartLabel',
      props: {label: 'Kunci privat', highlight: '🔑', caption: '100% milikmu'},
    },
  },
  {
    id: 's06',
    scene_type: 'bagian_4',
    text: 'P2P TRANSFER',
    subtext: 'Langsung, tanpa bank',
    voiceover:
      'Kirim uang pakai crypto itu peer-to-peer. Langsung dari kamu ke orang lain. Nggak lewat bank, nggak lewat pihak ketiga. Nggak ada yang bisa ngerecokin.',
    audio_file: 'audio/crypto/s06.mp3',
    icon: '↔️',
    sfx: 'whoosh',
    visual: {
      component: 'Compare',
      props: {
        a: 'Transfer via bank (lambat, ada fee)',
        b: 'Transfer P2P crypto (langsung, tanpa perantara)',
      },
    },
  },
  {
    id: 's07',
    scene_type: 'kenapa_penting',
    text: 'PAHAMI DULU',
    subtext: '4 poin ringkas',
    voiceover:
      'Jadi crypto itu: buku besar yang nggak bisa diubah, supply terbatas, kunci sepenuhnya milikmu, transfer tanpa bank. Pahami dulu, baru beli.',
    audio_file: 'audio/crypto/s07.mp3',
    icon: '💡',
    sfx: 'tick',
    visual: {
      component: 'Checklist',
      props: {
        items: [
          'Blockchain = tidak bisa diubah',
          'Supply terbatas',
          'Kunci sepenuhnya milikmu',
          'Transfer tanpa bank',
        ],
      },
    },
  },
  {
    id: 's08',
    scene_type: 'pilihan_kita',
    text: 'MULAI KECIL',
    subtext: 'Exchange resmi Indonesia',
    voiceover:
      'Kalau mau mulai, pakai exchange resmi di Indonesia, kayak Indodax, Tokocrypto, atau Pintu. Mulai kecil, jangan taruh semua uang. Crypto naik turunnya tajam.',
    audio_file: 'audio/crypto/s08.mp3',
    icon: '🛒',
    sfx: 'pop',
    visual: {
      component: 'ProductCard',
      props: {
        nama: 'Exchange resmi Indonesia (Indodax / Tokocrypto / Pintu)',
        harga_kisaran: 'Mulai dari ± Rp10.000–Rp50.000',
        kelebihan: ['Resmi, terdaftar Bappebti', 'Likuiditas tinggi'],
        kekurangan: ['Volatilitas tinggi', 'Risiko besar'],
      },
    },
  },
  {
    id: 's09',
    scene_type: 'cta_disclaimer',
    text: 'DISCLAIMER',
    subtext: 'Bukan saran finansial',
    voiceover:
      'Cek pilihan kita di link. Disclaimer: ini bukan saran finansial. Riset sendiri, mulai kecil, dan jangan taruh uang yang lo nggak siap kehilangan.',
    audio_file: 'audio/crypto/s09.mp3',
    icon: '📌',
    sfx: 'none',
    visual: {
      component: 'Disclaimer',
      props: {
        text: 'Bukan saran finansial. Riset sendiri. Mulai kecil. Jangan taruh uang yang lo nggak siap kehilangan.',
      },
    },
  },
];

export const CRYPTO_PILIHAN: PilihanKita[] = [
  {
    nama: 'Exchange resmi Indonesia (Indodax / Tokocrypto / Pintu)',
    harga_kisaran: 'Mulai dari ± Rp10.000–Rp50.000',
    tanggal_cek_harga: '2026-11-09',
    kelebihan: ['Resmi, terdaftar Bappebti', 'Likuiditas tinggi'],
    kekurangan: ['Volatilitas tinggi', 'Risiko besar'],
    link_shopee: '',
  },
];
