import type {BedahBeat, BedahMeta, PilihanKita} from './bedah';

export const PEDAS_META: BedahMeta = {
  judul: 'Kenapa Makanan Pedas Bikin Ketagihan?',
  no_katalog: 9,
  kategori: 'Sains & Gaya Hidup',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'pedas',
};

export const PEDAS_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: 'PEDAS SAMPE AIR MATA',
    subtext: 'Tetep nambah nasi... Kenapa?',
    voiceover:
      'Pedes sampai air mata tetep nambah nasi... Kenapa sih otak kita mau "disiksa" berkali-kali? Ternyata, pedas itu bukan rasa â€” tapi sinyal bahaya yang dibalas otak dengan hadiah kimia gratis.',
    caption:
      'Pedas sampai air mata, tetep nambah. Kenapa otak kita suka "disiksa"?',
    icon: 'ðŸŒ¶ï¸ðŸ§ ',
    sfx: 'whoosh',
    visual: {
      component: 'PartLabel',
      props: {label: 'PEDAS â‰  RASA', caption: 'Ini sinyal bahaya, bukan rasa lidah'},
    },
    audio_file: 'audio/pedas/s01.mp3',
  },
  {
    id: 's02',
    scene_type: 'bagian_1',
    text: 'BUKAN RASA, TAPI SAKIT',
    subtext: 'Capsaicin tipu saraf panas',
    voiceover:
      'Plot twist: Pedas itu BUKAN rasa. Rasa cuma lima: manis, asin, asam, pahit, umami. Pedas? Itu capsaicin nyamperin reseptor TRPV1 di lidah â€” yang tugasnya deteksi panas di atas 43 derajat. Otak terima sinyal: "Ei, ini kebakaran! Bahaya!" Padahal cuma cabai.',
    caption:
      'Pedas = bukan rasa. Capsaicin nyamperin reseptor panas TRPV1. Otak kira kebakaran.',
    icon: 'ðŸ‘…ðŸ”¥',
    sfx: 'pop',
    visual: {
      component: 'Compare',
      props: {
        a: 'RASA ASLI: Manis, Asin, Asam, Pahit, Umami',
        b: 'PEDAS: Sinyal "PANAS" dari saraf TRPV1',
      },
    },
    audio_file: 'audio/pedas/s02.mp3',
  },
  {
    id: 's03',
    scene_type: 'bagian_2',
    text: 'ENDORPHIN + DOPAMINE',
    subtext: 'Narkoba alami gratis dari otak',
    voiceover:
      'Otak terima sinyal "api" â†’ mode panik ON â†’ keluarin ENDORPHIN (penghilang sakit alami) + DOPAMINE (hormon kenikmatan). Kombinasi ini bikin lo merasa "high" ringan, happy, stress ilang. Efeknya mirip runner\'s high tapi versi makan. Gratis, legal, nggak perlu olahraga.',
    caption:
      'Sinyal panas â†’ otak panik â†’ release endorphin + dopamine â†’ happy gratis. Mirip runner\'s high.',
    icon: 'ðŸ§ âš¡',
    sfx: 'tick',
    visual: {
      component: 'Checklist',
      props: {
        items: [
          'Endorphin = penghilang rasa sakit alami',
          'Dopamine = hormon kenikmatan & reward',
          'Kombinasi = "high" ringan, stress ilang',
          'Gratis, legal, nggak perlu olahraga',
        ],
      },
    },
    audio_file: 'audio/pedas/s03.mp3',
  },
  {
    id: 's04',
    scene_type: 'bagian_3',
    text: 'TOLERANSI NAIK',
    subtext: 'Butuh level lebih tinggi buat "high" yang sama',
    voiceover:
      'Tapi otak pintar. Semakin sering makan pedas, semakin TOLERAN saraf lo. Level 1 dulu udah nangis, sekarang level 10 baru "sedikit pedes". Otak butuh stimulasi LEBIH BESAR buat dapet dopamine yang sama. Itulah kenapa lo kepengen makin pedes â€” bukan ngegosipin, tapi biologi.',
    caption:
      'Saraf jadi toleran â†’ butuh stimulasi lebih besar â†’ level pedas naik terus. Biologi, bukan gosip.',
    icon: 'ðŸ“ˆðŸŒ¶ï¸',
    sfx: 'pop',
    visual: {
      component: 'BigNumber',
      props: {value: '10x', unit: 'Toleransi capsaicin naik setelah rutin makan pedas'},
    },
    audio_file: 'audio/pedas/s04.mp3',
  },
  {
    id: 's05',
    scene_type: 'bagian_4',
    text: 'FAKTOR SOSIAL & PSIKOLOGIS',
    subtext: 'Benign masochism + identity "kuat pedas"',
    voiceover:
      'Bukan cuma kimia. Ada "benign masochism" â€” nikmatin rasa sakit yang aman, kaya nonton film horror tapi versi makan. Plus FOMO sosial: "Temenku level 15, aku kalah kalau level 5". Jadi identity: "Aku orangnya kuat pedas". Gabungin kimia otak + ego + sosial = ketagihan total.',
    caption:
      'Benign masochism (nikmatin sakit aman) + FOMO sosial + identity "kuat pedas" = ketagihan total.',
    icon: 'ðŸ¤ðŸŽ­',
    sfx: 'whoosh',
    visual: {
      component: 'Compare',
      props: {
        a: 'KIMIA: Endorphin + Dopamine + Toleransi',
        b: 'PSIKOLOGIS: Benign masochism + Social proof + Identity',
      },
    },
    audio_file: 'audio/pedas/s05.mp3',
  },
  {
    id: 's06',
    scene_type: 'cta_disclaimer',
    text: 'LEVEL BERAPA KAMU?',
    subtext: 'Comment di bawah! ðŸ‘‡',
    voiceover:
      'Jadi ketagihan pedas = otak lo main-main kimia + ego. Aman kok selama tak terlalu berlebihan. Tapi kalau sampai gastritis... itu bukan ketagihan, itu udah problem. Level berapa lo? Comment di bawah!',
    caption:
      'Aman kalau nggak berlebihan. Gastritis = udah problem, bukan ketagihan. Level berapa kamu?',
    icon: 'ðŸŒ¶ï¸ðŸ’¬',
    sfx: 'none',
    visual: {
      component: 'Disclaimer',
      props: {
        text: 'Konten ini edukasi, bukan nasihat medis. Kalau sakit perut/maag, kurangi pedas & konsultasi dokter. Makan pedas sadar, nggak paksa.',
      },
    },
    audio_file: 'audio/pedas/s06.mp3',
  },
];

export const PEDAS_PILIHAN: PilihanKita[] = [
  {
    nama: 'Tips Naik Level Pedas Aman',
    harga_kisaran: 'Gratis',
    tanggal_cek_harga: '2026-11-07',
    kelebihan: [
      'Mulai level rendah, naik perlahan',
      'Sediain susu/yogurt (casein netralin capsaicin)',
      'Makan bareng nasi/roti, jangan cuma cabenya',
      'Stop kalau perut mulai ngeluh',
    ],
    kekurangan: [
      'Butuh kesabaran, nggak instan',
      'Batas toleransi beda tiap orang',
    ],
    link_shopee: '',
  },
];
