import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

// Naskah: "Kenapa Kacamata Membuat Mata Lebih Jelas?"
// - voiceover = teks buat TTS (angka dieja biar kebaca natural)
// - caption   = teks yang tampil di layar (angka pakai digit)
// Setelah TTS jadi: taruh di public/audio/s01.mp3 dst, lalu set meta.with_audio = true.
// Durasi scene otomatis ngikut panjang audio (lihat calculateMetadata di Root.tsx).

export const KACAMATA_META: BedahMeta = {
  judul: 'Kenapa Kacamata Membuat Mata Lebih Jelas?',
  no_katalog: 8,
  kategori: 'Kesehatan',
  fps: 30,
  watermark: '', // dihapus sesuai permintaan
  with_audio: true, // aktifkan audio TTS
  with_sfx: false,
  slug: 'kacamata',
};

export const KACAMATA_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: '1 MILIAR+ ORANG',
    subtext: 'Hidupnya dibantu kacamata',
    voiceover:
      'Gue mikir, lebih dari satu miliar orang di dunia ini rabun jauh. Itu beneran banyak. Tapi lucunya, tinggal pasang kacamata — bam! Dunia langsung jadi tajam banget. Kok bisa sih?',
    caption:
      'Lebih dari 1 miliar orang rabun jauh. Tinggal pasang kacamata, dunia langsung jadi tajam. Kok bisa, ya?',
    icon: '👓',
    sfx: 'whoosh',
    visual: {
      component: 'BigNumber',
      props: {to: 1000000000, suffix: '+', unit: 'orang di dunia rabun jauh'},
    },
    audio_file: 'audio/s01.mp3',
  },
  {
    id: 's02',
    scene_type: 'masalah',
    text: 'BUKAN MATANYA RUSAK',
    subtext: 'Fokusnya aja yang meleset',
    voiceover:
      'Nah, ini penting: matanya nggak rusak, cuma salah fokus. Cahaya yang masuk ke mata, seharusnya mendarat di retina — tapi malah jatuh di depan atau di belakangnya. Jadinya? Semua kelihatan blur kayak foto yang nggak ke-fokus.',
    caption:
      'Ini bukan soal mata rusak. Cahaya jatuhnya meleset dari retina. Jadinya semua blur.',
    icon: '🌫️',
    sfx: 'pop',
    audio_file: 'audio/s02.mp3',
  },
  {
    id: 's03',
    scene_type: 'bagian_1',
    text: 'KORNEA: 2/3 FOKUS',
    subtext: 'Lapisan bening paling depan',
    voiceover:
      'Oke, kita bedah mulai dari depan. Yang pertama nemuin cahaya itu kornea — lapisan bening di paling depan bola mata. Dia yang ngerjain kerja kotor: sekitar dua pertiga total daya fokus mata datang dari sini. Kira-kira 43 dioptri. Lensa di belakang cuma nambahin sisanya.',
    caption:
      'Kornea = lapisan bening paling depan. 2/3 daya fokus mata. ≈ 43 dioptri.',
    icon: '🔍',
    sfx: 'tick',
    audio_file: 'audio/s03.mp3',
  },
  {
    id: 's04',
    scene_type: 'bagian_2',
    text: 'LENSA: PENYETEL HALUS',
    subtext: 'Menebal buat dekat, menipis buat jauh',
    voiceover:
      'Terus di belakang kornea ada lensa. Tugasnya nyetel halus — kayak kamera yang auto-fokus. Liat HP? Dia menebal. Liat jauh? Dia menipis. Otomatis, nggak perlu mikir. Di mata muda, range akomodasinya bisa sampe 10-14 dioptri.',
    caption:
      'Lensa = auto-fokus alami. Menebal buat dekat, menipis buat jauh. Range 10-14 dioptri.',
    icon: '⚙️',
    sfx: 'tick',
    audio_file: 'audio/s04.mp3',
  },
  {
    id: 's05',
    scene_type: 'bagian_3',
    text: 'RETINA: LAYARNYA',
    subtext: 'Mirip sensor kamera',
    voiceover:
      'Terakhir, retina. Ini layar tempat bayangan harus mendarat — mirip sensor di kamera. Kalau bayangan jatuh di depannya, itu miopi. Kalau jatuh di belakangnya, hipermetropi. Dua-duanya bikin blur. Jadi rahasianya simpel: bayangan mesti pas di sini.',
    caption:
      'Retina = layar bayangan (mirip sensor kamera). Fokus meleset = miopi/hipermetropi.',
    icon: '🎯',
    sfx: 'pop',
    audio_file: 'audio/s05.mp3',
  },
  {
    id: 's06',
    scene_type: 'bagian_4',
    text: 'KACAMATA: GESER FOKUS',
    subtext: 'Lensa cekung mundurin titik fokus',
    voiceover:
      'Nah, di sinilah kacamata masuk. Kacamata minus pakai lensa cekung — dia nyebarin cahaya sedikit duluan, biar titik fokus mundur dan pas mendarat di retina. Gampang bilangnya: dia benerin "kekeliruan" cahaya sebelum masuk ke mata. Pas, dunia langsung tajam.',
    caption:
      'Kacamata minus = lensa cekung. Nyebarin cahaya dulu, fokus mundur ke retina. Pas = tajam.',
    icon: '👓',
    sfx: 'whoosh',
    audio_file: 'audio/s06.mp3',
  },
  {
    id: 's07',
    scene_type: 'kenapa_penting',
    text: 'BUKAN PENYEMBUH',
    subtext: 'Cuma ngebenerin jalur cahaya',
    voiceover:
      'Tapi jangan salah sangka ya — kacamata itu nggak nyembuhin mata. Dia cuma ngebenerin jalur cahayanya aja. Bentuk bola matamu, keritingan kornea, kelelahan lensa... semuanya tetep sama. Makanya kalau dilepas, ya balik blur lagi. Itu solusi optik, bukan medis.',
    caption:
      'Kacamata = korektor optik, bukan pengobatan. Bentuk mata nggak berubah. Dilepas = balik blur.',
    icon: '💡',
    sfx: 'tick',
    visual: {
      component: 'Checklist',
      props: {
        items: ['Kacamata = korektor cahaya', 'Bentuk mata nggak berubah', 'Dilepas = balik blur'],
      },
    },
    audio_file: 'audio/s07.mp3',
  },
  {
    id: 's08',
    scene_type: 'pilihan_kita',
    text: 'PILIHAN KITA',
    subtext: 'Uji mata dulu, baru pilih lensa',
    voiceover:
      'Kalau mau beli kacamata, wajib uji mata dulu di optik — jangan asal nebak. Buat minus ringan sampai sedang, lensa CR-39 indeks 1,5 udah cukup buat sehari-hari. Kisaran harganya sekitar tujuh puluh lima ribu sampai dua ratus ribu rupiah. Kalau minusnya di atas 6 dioptri, mending pilih high-index biar nggak tebal.',
    caption:
      'Wajib uji mata di optik dulu. Minus ringan-sedang: CR-39 indeks 1,5 (Rp75 rb–200 rb). Minus >6D: high-index.',
    icon: '🛒',
    sfx: 'pop',
    visual: {component: 'ProductCard', props: {}},
    audio_file: 'audio/s08.mp3',
  },
  {
    id: 's09',
    scene_type: 'cta_disclaimer',
    text: 'UJI MATA DULU',
    subtext: 'Jangan beli kacamata asal tebak',
    voiceover:
      'Link pilihan kita ada di bawah. Oh iya, satu hal: merek nggak bisa bayar biar masuk di daftar ini. Harganya tetep sama buat kamu, kami cuma dapat komisi kecil. Jadi tenang, ini emang rekomendasi jujur.',
    caption:
      'Link pilihan kita ada di bawah. Merek nggak bisa bayar untuk masuk daftar. Harganya sama buat kamu, kami dapat komisi kecil.',
    icon: '📌',
    sfx: 'none',
    visual: {
      component: 'Disclaimer',
      props: {
        text: 'Merek nggak bisa bayar buat masuk pilihan. Harganya sama buat kamu, kami dapat komisi kecil.',
      },
    },
    audio_file: 'audio/s09.mp3',
  },
];

export const KACAMATA_PILIHAN: PilihanKita[] = [
  {
    nama: 'Lensa CR-39 indeks 1,5',
    harga_kisaran: 'Rp75 rb – Rp200 rb',
    tanggal_cek_harga: '2026-11-07',
    kelebihan: ['Ringan', 'Cukup untuk minus ringan–sedang', 'Bisa ditambah coating UV400'],
    kekurangan: ['Minus di atas 6D: pilih high-index'],
    link_shopee: '',
  },
];
