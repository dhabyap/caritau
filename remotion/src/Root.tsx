import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {Shorts, Beat} from './Shorts';

type ShortsProps = {beats?: Beat[]; loop?: boolean};
import {Bedah, BedahProps, audioSrcOf, totalFrames} from './bedah';
import {KOPI_BAB_META, KOPI_BAB_BEATS, KOPI_BAB_PILIHAN} from './kopi_bab';
import {MAKANAN_PEDAS_META, MAKANAN_PEDAS_BEATS, MAKANAN_PEDAS_PILIHAN} from './makanan_pedas';
import {KACAMATA_BEATS, KACAMATA_META, KACAMATA_PILIHAN} from './kacamata';
import {PEDAS_BEATS, PEDAS_META, PEDAS_PILIHAN} from './pedas';
import {CRYPTO_META, CRYPTO_BEATS, CRYPTO_PILIHAN} from './crypto';
import {SUNSCREEN_META, SUNSCREEN_BEATS, SUNSCREEN_PILIHAN} from './sunscreen';

const DEFAULT_BEATS: Beat[] = [
  {text: 'PRODUK', subtext: 'Yang kamu pakai setiap hari', duration_frames: 90},
  {text: 'FISIKA', subtext: 'Di balik yang kelihatan sederhana', duration_frames: 90},
  {text: 'DESAIN', subtext: 'Bukan sulap, tapi logika', duration_frames: 90},
];

const sumBeats = (beats: Beat[]) => beats.reduce((a, b) => a + (b.duration_frames || 90), 0);

// Durasi tiap scene ngikut panjang audio asli (kalau with_audio = true),
// kalau nggak ya pakai estimasi dari jumlah kata VO.
// Path audio WAJIB lewat audioSrcOf supaya topik tidak saling menimpa file.
const calcBedah: CalculateMetadataFunction<BedahProps> = async ({props}) => {
  const fps = props.meta.fps;
  let beats = props.beats;
  if (props.meta.with_audio) {
    beats = await Promise.all(
      props.beats.map(async (b) => {
        const src = audioSrcOf(b, props.meta);
        if (!src) return b;
        try {
          const sec = await getAudioDurationInSeconds(staticFile(src));
          return {...b, audio_duration_frames: Math.ceil(sec * fps)};
        } catch {
          return b;
        }
      }),
    );
  }
  return {durationInFrames: totalFrames(beats, fps), props: {...props, beats}};
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Shorts"
        component={Shorts}
        durationInFrames={sumBeats(DEFAULT_BEATS)}
        defaultProps={{beats: DEFAULT_BEATS, loop: false}}
        calculateMetadata={({props}: {props: ShortsProps}) => ({durationInFrames: sumBeats(props.beats || DEFAULT_BEATS)})}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Kacamata"
        component={Bedah}
        durationInFrames={totalFrames(KACAMATA_BEATS, KACAMATA_META.fps)}
        fps={KACAMATA_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: KACAMATA_META, beats: KACAMATA_BEATS, pilihan_kita: KACAMATA_PILIHAN}}
        calculateMetadata={calcBedah}
      />
      <Composition
        id="Pedas"
        component={Bedah}
        durationInFrames={totalFrames(PEDAS_BEATS, PEDAS_META.fps)}
        fps={PEDAS_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: PEDAS_META, beats: PEDAS_BEATS, pilihan_kita: PEDAS_PILIHAN}}
        calculateMetadata={calcBedah}
      />
    
      <Composition
        id="makanan-pedas"
        component={Bedah}
        durationInFrames={totalFrames(MAKANAN_PEDAS_BEATS, MAKANAN_PEDAS_META.fps)}
        fps={MAKANAN_PEDAS_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: MAKANAN_PEDAS_META, beats: MAKANAN_PEDAS_BEATS, pilihan_kita: MAKANAN_PEDAS_PILIHAN}}
        calculateMetadata={calcBedah}
      />
    
      <Composition
        id="Crypto"
        component={Bedah}
        durationInFrames={totalFrames(CRYPTO_BEATS, CRYPTO_META.fps)}
        fps={CRYPTO_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: CRYPTO_META, beats: CRYPTO_BEATS, pilihan_kita: CRYPTO_PILIHAN}}
        calculateMetadata={calcBedah}
      />
      <Composition
        id="Sunscreen"
        component={Bedah}
        durationInFrames={totalFrames(SUNSCREEN_BEATS, SUNSCREEN_META.fps)}
        fps={SUNSCREEN_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: SUNSCREEN_META, beats: SUNSCREEN_BEATS, pilihan_kita: SUNSCREEN_PILIHAN}}
        calculateMetadata={calcBedah}
      />
      <Composition
        id="kopi-bab"
        component={Bedah}
        durationInFrames={totalFrames(KOPI_BAB_BEATS, KOPI_BAB_META.fps)}
        fps={KOPI_BAB_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: KOPI_BAB_META, beats: KOPI_BAB_BEATS, pilihan_kita: KOPI_BAB_PILIHAN}}
        calculateMetadata={calcBedah}
      />
    </>
  );
};
