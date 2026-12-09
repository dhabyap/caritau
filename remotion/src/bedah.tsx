import React from 'react';
import {TransitionSeries, springTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {fade} from '@remotion/transitions/fade';
import {wipe} from '@remotion/transitions/wipe';
import {flip} from '@remotion/transitions/flip';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// â”€â”€ types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type BedahSource = {
  klaim: string;
  nama: string;
  url: string;
  tahun: number;
  terverifikasi: boolean;
};

export type BedahVisualComponent =
  | 'BigNumber'
  | 'PartLabel'
  | 'Compare'
  | 'Checklist'
  | 'ProductCard'
  | 'Disclaimer';

export type BedahBeat = {
  id: string;
  scene_type:
    | 'hook'
    | 'masalah'
    | 'bagian_1'
    | 'bagian_2'
    | 'bagian_3'
    | 'bagian_4'
    | 'bagian_5'
    | 'kenapa_penting'
    | 'pilihan_kita'
    | 'cta_disclaimer';
  text: string;
  subtext: string;
  voiceover: string;
  caption?: string; // optional display text (differs from voiceover)
  sources?: BedahSource[];
  visual?: {
    component: BedahVisualComponent;
    props: Record<string, unknown>;
  };
  sfx?: 'whoosh' | 'pop' | 'tick' | 'none';
  icon: string;
  /** Explicit topic-specific visual set. Only set this when the beat has a
   *  hand-built illustration of its own (e.g. kopi sequence). */
  scene_visual?: string;
  audio_file?: string;
  audio_duration_frames?: number;
};

export type BedahMeta = {
  judul: string;
  no_katalog: number;
  kategori: string;
  fps: number;
  watermark?: string;
  with_audio?: boolean;
  with_sfx?: boolean;
  /** Folder name under public/audio so topics never overwrite each other. */
  slug?: string;
};

export type PilihanKita = {
  nama: string;
  harga_kisaran: string;
  tanggal_cek_harga: string;
  kelebihan: string[];
  kekurangan: string[];
  link_shopee: string;
};

// â”€â”€ design tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Dark, disciplined palette. One accent per scene, no rainbow scatter.
const ACCENTS: Record<string, string> = {
  hook: '#33E7D4', // cyan
  masalah: '#8A94A6', // muted grey â€” the "problem" is quiet
  bagian_1: '#33E7D4', // cornea â€” cyan
  bagian_2: '#FFB13C', // lens â€” amber
  bagian_3: '#FF4D8D', // retina â€” magenta
  bagian_4: '#43E08A', // glasses â€” green
  bagian_5: '#43E08A',
  kenapa_penting: '#F4F7FB', // white â€” the point is clean
  pilihan_kita: '#FFB13C', // amber â€” product
  cta_disclaimer: '#8A94A6', // quiet
  // Pedas-specific accents
  pedas_hook: '#FF4D6A', // chili red
  pedas_bagian_1: '#FF6B35', // orange-red
  pedas_bagian_2: '#A78BFA', // purple (dopamine)
  pedas_bagian_3: '#FBBF24', // amber (tolerance rising)
  pedas_bagian_4: '#33E7D4', // cyan (social)
  pedas_cta: '#FF4D6A', // chili red
};

const BG = '#0A0E14';
const INK = '#F4F7FB';
const FONT = 'Inter, system-ui, -apple-system, sans-serif';
const GOOD = '#43E08A';
const BAD = '#FF4D6A';

// â”€â”€ timing helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const TRANSITION_FRAMES = 14;
const HEAD = TRANSITION_FRAMES;
// Ruang napas setelah VO selesai. Harus >= TRANSITION_FRAMES supaya transisi
// tidak pernah menimpa suara, plus ekor supaya kalimat tidak nempel ke cut.
const TAIL = 18;
// VO tidak mulai tepat di frame 0 supaya potongan scene tidak terasa "dipotong".
export const AUDIO_LEAD = 6;
const WORDS_PER_SEC = 2.7;

export const estimateVoiceFrames = (b: BedahBeat, fps: number) =>
  Math.ceil((b.voiceover.trim().split(/\s+/).length / WORDS_PER_SEC) * fps);

export const voiceFrames = (b: BedahBeat, fps: number) =>
  b.audio_duration_frames ?? estimateVoiceFrames(b, fps);

export const sceneFrames = (b: BedahBeat, fps: number) => HEAD + voiceFrames(b, fps) + TAIL;

export const totalFrames = (beats: BedahBeat[], fps: number) =>
  beats.reduce((a, b) => a + sceneFrames(b, fps), 0) - TRANSITION_FRAMES * Math.max(0, beats.length - 1);

// Custom smooth rotate animation
function RotatingIcon({children, accent}: {children: React.ReactNode, accent: string}) {
    const frame = useCurrentFrame();
    const rotate = Math.sin(frame * 0.05) * 15;
    return <div style={{transform: `rotate(${rotate}deg)`, color: accent}}>{children}</div>
}

// Draw path animation for better flow
function PathDrawer({d, color, width}: {d: string, color: string, width: number}) {
    const frame = useCurrentFrame();
    const progress = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
    return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="1000" strokeDashoffset={1000 * (1 - progress)} />;
}

// Particle flow for visual interest
function ParticleFlow({accent}: {accent: string}) {
    const frame = useCurrentFrame();
    return (
        <g>
            {[...Array(5)].map((_, i) => {
                const x = 50 + i * 70 + Math.sin(frame * 0.05 + i) * 20;
                const y = 100 + Math.cos(frame * 0.03 + i) * 40;
                return <circle key={i} cx={x} cy={y} r={4} fill={accent} opacity={0.6 + 0.4 * Math.sin(frame/2 + i)} />
            })}
        </g>
    );
}

function LightParticles({ progress, frame, rays, accent, count = 6 }: { progress: number; frame: number; rays: RayTuple[]; accent: string; count?: number }) {
  return (
    <g>
      {rays.flatMap((ray, rayIdx) =>
        Array.from({ length: count }, (_, i) => {
          const t = ((frame * 0.01 + rayIdx * 0.2 + i / count) % 1) * progress;
          const x = ray[0] + (ray[2] - ray[0]) * t;
          const y = ray[1] + (ray[3] - ray[1]) * t;
          const opacity = 0.4 + 0.6 * Math.sin(t * Math.PI);
          return <circle key={`p-${rayIdx}-${i}`} cx={x} cy={y} r={3} fill={accent} opacity={opacity} />;
        })
      )}
    </g>
  );
}

// Cornea: a translucent water-lens dome with light bending through it â€” enhanced with particle flow
function CorneaIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const bendStart = interpolate(progress, [0.2, 0.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const domeOpacity = interpolate(progress, [0, 0.3], [0, 1], { extrapolateLeft: 'clamp' });
  const pulse = 1 + 0.05 * Math.sin(frame / 5);
  
  // Ray definitions: [x1, y1, x2, y2] for incoming + converging
  const raysIn = [
    [360, 120, 140, 185],
    [370, 200, 150, 200],
    [360, 280, 140, 215],
  ] as const satisfies RayTuple[];
  const raysConv = [
    [140, 185, 250, 200],
    [150, 200, 250, 200],
    [140, 215, 250, 200],
  ] as const satisfies RayTuple[];
  
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center' }}>
      <defs>
        <radialGradient id="corneaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}40`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="corneaBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* eye cross-section outline */}
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      {/* cornea dome (front) â€” with glow when active */}
      <path
        d="M 60 140 Q 20 200 60 260"
        fill="url(#corneaGlow)"
        stroke={accent}
        strokeWidth={10 + 2 * Math.sin(frame / 4)}
        strokeLinecap="round"
        opacity={domeOpacity}
        filter="url(#corneaBlur)"
      />
      <path d="M 60 140 Q 20 200 60 260" fill={accent} opacity={domeOpacity * 0.15} />
      {/* incoming light rays â€” animated draw */}
      <g opacity={bendStart}>
        {raysIn.map((r, i) => (
          <line
            key={i}
            x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]}
            stroke={INK} strokeWidth={3} opacity="0.7"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bendStart}
          />
        ))}
        {/* converging to focus point on retina */}
        {raysConv.map((r, i) => (
          <line
            key={`c-${i}`}
            x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]}
            stroke={accent} strokeWidth={4} opacity="0.9"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bendStart}
            filter="url(#corneaBlur)"
          />
        ))}
        {/* focus point with pulse ring */}
        <g>
          <circle cx="250" cy="200" r={8 + 4 * Math.sin(frame / 3)} fill={accent} filter="url(#corneaBlur)" />
          <circle cx="250" cy="200" r={16 + 8 * Math.sin(frame / 4)} fill="none" stroke={accent} strokeWidth={2} opacity={0.5} />
        </g>
      </g>
      {/* animated particles flowing along rays */}
      <LightParticles progress={bendStart} frame={frame} rays={raysIn} accent={accent} count={5} />
      <LightParticles progress={bendStart} frame={frame} rays={raysConv} accent={accent} count={4} />
      {/* label tick */}
      <line x1="60" y1="260" x2="60" y2="320" stroke={accent} strokeWidth={2} opacity={domeOpacity * 0.6} />
      <text x="66" y="340" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600">kornea â€” 2/3 daya fokus</text>
    </svg>
  );
}

// Eye lens: an elastic biconvex that squishes between far/near focus â€” with breathing + particles
function LensIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  // lens bulges back and forth to show accommodation â€” natural breathing
  const breath = Math.sin(frame * 0.08);
  const bulge = Math.sin(progress * Math.PI * 2) * 18 + breath * 4;
  const lensW = 46 + bulge;
  const lensH = 72 + breath * 2;
  const focusShift = interpolate(progress, [0, 1], [-40, 40]);
  const rays = interpolate(progress, [0.1, 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const lensRays: [number, number, number, number][] = [
    [360, 200, 150, 200],
    [150, 200, 300, 200],
  ];
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <radialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}35`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="lensBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      {/* the elastic lens â€” breathing + width changes with accommodation */}
      <g filter="url(#lensBlur)">
        <ellipse
          cx="150"
          cy="200"
          rx={lensW}
          ry={lensH}
          fill="url(#lensGlow)"
          stroke={accent}
          strokeWidth="6"
        />
        <ellipse cx="150" cy="200" rx={lensW * 0.55} ry={lensH * 0.55} fill={accent} opacity="0.15" />
      </g>
      {/* ciliary muscle hints â€” contract/relax with lens */}
      <g transform={`translate(150 200) rotate(${breath * 5}) translate(-150 -200)`}>
        <path d="M 110 150 Q 90 200 110 250" fill="none" stroke="#2A3446" strokeWidth="5" opacity="0.8" />
        <path d="M 190 150 Q 210 200 190 250" fill="none" stroke="#2A3446" strokeWidth="5" opacity="0.8" />
      </g>
      {/* light path with focus point that shifts */}
      <g opacity={rays}>
        <line x1="360" y1="200" x2="150" y2="200" stroke={INK} strokeWidth={3} opacity="0.6" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rays} />
        <line x1="150" y1="200" x2="300" y2="200" stroke={accent} strokeWidth={4} filter="url(#lensBlur)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rays} />
        {/* focus point â€” moves with focusShift */}
        <circle cx={300 + focusShift} cy="200" r={10 + 4 * Math.sin(frame / 3)} fill={accent} filter="url(#lensBlur)" />
        <circle cx={300 + focusShift} cy="200" r={18 + 6 * Math.sin(frame / 4)} fill="none" stroke={accent} strokeWidth={2} opacity={0.5} />
      </g>
      {/* particle flow */}
      <LightParticles progress={rays} frame={frame} rays={lensRays} accent={accent} count={4} />
      <text x="200" y="340" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">lensa elastis â€” auto-fokus</text>
      {/* focus shift indicator */}
      <line x1="260" y1="230" x2={260 + focusShift} y2="230" stroke="#2A3446" strokeWidth="2" strokeDasharray="4 4" />
      {/* range label */}
      <text x="200" y="292" fill={INK} fontSize="18" fontFamily={FONT} opacity="0.8" textAnchor="middle">range: 10â€“14 dioptri</text>
    </svg>
  );
}

// Retina: a camera-film frame at the back of the eye â€” with sharp/blur transition drama
function RetinaIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const imageOpacity = interpolate(progress, [0.2, 0.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sharpness = interpolate(progress, [0.4, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blurRadius = (1 - sharpness) * 8;
  const isSharp = sharpness > 0.9;
  
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="retinaBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={blurRadius} />
        </filter>
        <filter id="retinaGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="retinaGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}25`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      {/* retina as film frame at back â€” glows when sharp */}
      <rect
        x="288" y="140" width="34" height="120" rx="4"
        fill={isSharp ? "url(#retinaGrad)" : `${accent}20`}
        stroke={accent}
        strokeWidth={isSharp ? 5 : 3}
        filter={isSharp ? "url(#retinaGlow)" : undefined}
      />
      {/* film sprocket holes â€” animate when sharp */}
      {[0,1,2,3,4].map((i) => (
        <circle
          key={i}
          cx="305" cy={150 + i * 24}
          r={isSharp ? 5 : 4}
          fill={isSharp ? accent : BG}
          stroke={accent}
          strokeWidth={isSharp ? 3 : 1.5}
          opacity={isSharp ? 1 : 0.7}
        >
          {isSharp && <animate attributeName="r" values="4;6;4" dur="1.5s" repeatCount="indefinite" />}
        </circle>
      ))}
      {/* light path â€” blurry to sharp transition */}
      <g opacity={imageOpacity}>
        <line x1="60" y1="200" x2="305" y2="200" stroke={INK} strokeWidth="3" opacity="0.5" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - imageOpacity} />
        <circle cx="305" cy="200" r={isSharp ? 8 : 12} fill={isSharp ? GOOD : BAD} filter={isSharp ? "url(#retinaGlow)" : "url(#retinaBlur)"} />
        {/* sharp focus rings */}
        {isSharp && (
          <g>
            <circle cx="305" cy="200" r={14} fill="none" stroke={GOOD} strokeWidth={2} opacity={0.8} strokeDasharray="88">
              <animate attributeName="stroke-dashoffset" values="0;88;0" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="305" cy="200" r={20} fill="none" stroke={GOOD} strokeWidth={1} opacity={0.4} strokeDasharray="125">
              <animate attributeName="stroke-dashoffset" values="125;0;125" dur="3s" repeatCount="indefinite" />
            </circle>
          </g>
        )}
      </g>
      <text x="305" y="310" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">retina = layar bayangan</text>
      <text x="305" y="335" fill={isSharp ? GOOD : BAD} fontSize="18" fontFamily={FONT} fontWeight={isSharp ? 700 : 500} textAnchor="middle">
        {isSharp ? 'FOKUS PAS âœ“' : 'MENUNGGU FOKUS...'}
      </text>
    </svg>
  );
}

// Glasses: a frame with a concave lens that shifts the focal point to the retina â€” dramatic focus pull
function GlassesIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const shiftProgress = interpolate(progress, [0.15, 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const lensAppear = interpolate(progress, [0, 0.3], [0, 1], { extrapolateLeft: 'clamp' });
  const wrongFocus = 250; // in front of retina (288)
  const rightFocus = 305;
  const focusX = wrongFocus + (rightFocus - wrongFocus) * shiftProgress;
  const isCorrected = shiftProgress > 0.9;
  const breath = Math.sin(frame * 0.06);
  
  // Ray paths through glasses
  const raysIn: [number, number, number, number][] = [
    [360, 120, 140, 185],
    [370, 200, 150, 200],
    [360, 280, 140, 215],
  ];
  const raysThroughLens: [number, number, number, number][] = [
    [140, 185, focusX, 200],
    [150, 200, focusX, 200],
    [140, 215, focusX, 200],
  ];
  
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="glassesBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={(1 - shiftProgress) * 6} />
        </filter>
        <filter id="glassesGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="lensGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={`${accent}00`} />
          <stop offset="50%" stopColor={`${accent}40`} />
          <stop offset="100%" stopColor={`${accent}00`} />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      {/* retina target */}
      <rect x="288" y="140" width="34" height="120" rx="4" fill={isCorrected ? "url(#lensGrad)" : "none"} stroke={isCorrected ? GOOD : "#2A3446"} strokeWidth={isCorrected ? 4 : 2} />
      {/* incoming rays â€” before lens */}
      <g opacity={lensAppear}>
        {raysIn.map((r, i) => (
          <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={INK} strokeWidth={3} opacity="0.7" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lensAppear} />
        ))}
      </g>
      {/* concave lens in front of eye â€” slides in */}
      <g opacity={lensAppear} transform={`translate(${(1 - lensAppear) * -30} 0)`}>
        <path d="M 60 130 Q 90 200 60 270" fill="url(#lensGrad)" stroke={accent} strokeWidth="10" strokeLinecap="round" filter="url(#glassesGlow)" />
        <path d="M 60 130 Q 90 200 60 270" fill="none" stroke={INK} strokeWidth="2" opacity="0.3" />
        {/* lens coating reflections */}
        <path d="M 65 160 Q 72 200 65 240" stroke={INK} strokeWidth={1.5} opacity="0.4" />
        <path d="M 83 160 Q 76 200 83 240" stroke={INK} strokeWidth={1.5} opacity="0.4" />
      </g>
      {/* rays through lens â€” diverging then converging on retina */}
      <g opacity={shiftProgress}>
        {raysThroughLens.map((r, i) => (
          <line
            key={i}
            x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]}
            stroke={isCorrected ? GOOD : BAD}
            strokeWidth={4}
            filter={isCorrected ? "url(#glassesGlow)" : "url(#glassesBlur)"}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - shiftProgress}
          />
        ))}
        {/* focus point â€” dramatic arrival on retina */}
        <g>
          <circle
            cx={focusX} cy="200"
            r={isCorrected ? 12 : 8 + 4 * Math.sin(frame / 3)}
            fill={isCorrected ? GOOD : BAD}
            filter={isCorrected ? "url(#glassesGlow)" : "url(#glassesBlur)"}
          >
            {isCorrected && <animate attributeName="r" values="8;14;8" dur="1.5s" repeatCount="indefinite" />}
          </circle>
          <circle
            cx={focusX} cy="200"
            r={isCorrected ? 22 : 16}
            fill="none"
            stroke={isCorrected ? GOOD : BAD}
            strokeWidth={3}
            opacity={isCorrected ? 0.7 : 0.4}
          />
        </g>
      </g>
      {/* particle flow through glasses */}
      <LightParticles progress={lensAppear} frame={frame} rays={raysIn} accent={accent} count={4} />
      <LightParticles progress={shiftProgress} frame={frame} rays={raysThroughLens} accent={accent} count={4} />
      {/* labels â€” dua baris terpisah supaya tidak saling menimpa */}
      <text x="200" y="320" fill={accent} fontSize="20" fontFamily={FONT} fontWeight="600" textAnchor="middle">
        lensa cekung â€” koreksi
      </text>
      <text x="200" y="358" fill={isCorrected ? GOOD : BAD} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        {isCorrected ? 'FOKUS PAS DI RETINA âœ“' : 'KOREKSI BERLANGSUNG...'}
      </text>
    </svg>
  );
}

// Scene "masalah" sebelumnya return null â†’ 70% frame jadi hitam.
// Motif blur â†’ fokus ini dipakai untuk semua topik.
function BlurFocusIllustration({progress, accent}: {progress: number; accent: string}) {
  const frame = useCurrentFrame();
  const sharp = interpolate(progress, [0.12, 0.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const blurAmount = (1 - sharp) * 10;
  const drift = Math.sin(frame / 26) * 7;
  const rays: [number, number, number, number][] = [
    [58, 138, 246, 186],
    [58, 200, 246, 200],
    [58, 262, 246, 214],
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="focusBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={blurAmount} />
        </filter>
        <radialGradient id="focusGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}55`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="200" rx="142" ry="94" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.65" />
      <path d="M 252 138 Q 330 200 252 262" fill="none" stroke={accent} strokeWidth="6" opacity="0.45" />

      <g opacity={0.35 + 0.55 * sharp}>
        {rays.map((r, i) => (
          <line
            key={i}
            x1={r[0]}
            y1={r[1]}
            x2={r[2]}
            y2={r[3]}
            stroke={sharp > 0.5 ? accent : INK}
            strokeWidth={3}
            opacity={0.5 + 0.4 * sharp}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - Math.min(1, progress * 3)}
          />
        ))}
      </g>

      <circle cx={248 + drift * 0.3} cy="200" r={16 + 3 * Math.sin(frame / 6)} fill="url(#focusGlow)" />
      <g filter="url(#focusBlur)">
        <circle cx="248" cy="200" r={9 + 4 * (1 - sharp)} fill={accent} opacity={0.9} />
      </g>
      <circle cx="248" cy="200" r={18} fill="none" stroke={accent} strokeWidth="2" opacity={0.25 + 0.55 * sharp} />

      <text
        x="200"
        y="330"
        fill={sharp > 0.5 ? accent : '#8A94A6'}
        fontSize="20"
        fontFamily={FONT}
        fontWeight="700"
        textAnchor="middle"
      >
        {sharp > 0.5 ? 'FOKUS PAS DI RETINA' : 'CAHAYA MELESET DARI RETINA'}
      </text>
      <text x="200" y="358" fill="#64748B" fontSize="16" fontFamily={FONT} textAnchor="middle">
        makin fokus seiring penjelasan
      </text>
    </svg>
  );
}

// â”€â”€ Pedas-specific illustrations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

// Hook: Chili pepper morphing into brain â€” the "pain = reward" concept
function PedasHookIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(frame / 4);
  const morphProgress = interpolate(progress, [0.1, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chiliScale = interpolate(morphProgress, [0, 0.5, 1], [1, 1.2, 0.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const brainScale = interpolate(morphProgress, [0, 0.5, 1], [0.3, 1.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chiliOpacity = interpolate(morphProgress, [0, 0.5, 1], [1, 0.5, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const brainOpacity = interpolate(morphProgress, [0, 0.5, 1], [0, 0.5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const particlePhase = frame * 0.02;

  // Chili pepper path
  const chiliPath = `M 200 100 Q 170 180 200 280 Q 230 180 200 100`;
  // Brain outline path (simplified)
  const brainLeft = `M 200 180 Q 140 140 120 200 Q 140 260 200 220`;
  const brainRight = `M 200 180 Q 260 140 280 200 Q 260 260 200 220`;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center' }}>
      <defs>
        <filter id="chiliGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="chiliGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#CC0000" />
        </radialGradient>
        <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {/* Chili pepper â€” morphing out */}
      <g opacity={chiliOpacity} transform={`scale(${chiliScale}) translate(0, -20)`}>
        <path d={chiliPath} fill="url(#chiliGrad)" filter="url(#chiliGlow)" stroke={accent} strokeWidth="4" />
        {/* Stem */}
        <path d="M 200 90 Q 210 60 220 40" fill="none" stroke="#43E08A" strokeWidth="6" strokeLinecap="round" />
        <path d="M 220 40 Q 230 20 240 30" fill="none" stroke="#43E08A" strokeWidth="4" strokeLinecap="round" />
        {/* Spark particles around chili */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + particlePhase;
          const r = 140 + 20 * Math.sin(frame / 3 + i);
          const x = 200 + r * Math.cos(angle);
          const y = 190 + r * 0.5 * Math.sin(angle);
          return (
            <circle
              key={`spark-${i}`}
              cx={x}
              cy={y}
              r={4 + 2 * Math.sin(frame / 2 + i)}
              fill={accent}
              opacity={0.7 + 0.3 * Math.sin(frame / 2 + i)}
              filter="url(#chiliGlow)"
            >
              <animate attributeName="r" values="2;6;2" dur="1.5s" repeatCount="indefinite" begin={`${i * 0.2}s`} />
            </circle>
          );
        })}
      </g>
      {/* Brain â€” morphing in */}
      <g opacity={brainOpacity} transform={`scale(${brainScale}) translate(0, 10)`}>
        <path d={brainLeft} fill="url(#brainGrad)" stroke="#A78BFA" strokeWidth="3" opacity="0.8" filter="url(#chiliGlow)" />
        <path d={brainRight} fill="url(#brainGrad)" stroke="#A78BFA" strokeWidth="3" opacity="0.8" filter="url(#chiliGlow)" />
        {/* Brain folds */}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={`fold-${i}`}
            d={`M ${140 + i * 20} 160 Q ${150 + i * 20} 200 ${140 + i * 20} 240`}
            fill="none"
            stroke="#818CF8"
            strokeWidth="2"
            opacity="0.5"
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={`fold-r-${i}`}
            d={`M ${260 - i * 20} 160 Q ${250 - i * 20} 200 ${260 - i * 20} 240`}
            fill="none"
            stroke="#818CF8"
            strokeWidth="2"
            opacity="0.5"
          />
        ))}
        {/* Synapse sparks */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 150 + i * 30;
          const y = 190 + 20 * Math.sin(frame / 3 + i);
          return (
            <g key={`synapse-${i}`}>
              <circle cx={x} cy={y} r={3} fill="#FBBF24" opacity={0.8 + 0.2 * Math.sin(frame / 2 + i)} filter="url(#chiliGlow)">
                <animate attributeName="r" values="2;5;2" dur="1s" repeatCount="indefinite" begin={`${i * 0.15}s`} />
              </circle>
              <circle cx={x} cy={y} r={8} fill="none" stroke="#FBBF24" strokeWidth="1.5" opacity={0.4}>
                <animate attributeName="r" values="5;12;5" dur="1.5s" repeatCount="indefinite" begin={`${i * 0.15}s`} />
              </circle>
            </g>
          );
        })}
      </g>
      {/* Label */}
      <text x="200" y="350" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">cabai â†’ sinyal api â†’ otak reward</text>
    </svg>
  );
}

// Bagian 1: Tongue with TRPV1 receptors sending "heat" signal to brain
function PedasBagian1Illustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const signalProgress = interpolate(progress, [0.1, 0.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const receptorPulse = 1 + 0.15 * Math.sin(frame / 2);
  const showBrain = progress > 0.3;

  // Tongue outline
  const tonguePath = `M 100 250 Q 200 180 300 250 Q 250 300 200 340 Q 150 300 100 250`;

  // Receptor positions on tongue
  const receptors = [
    {x: 140, y: 260}, {x: 180, y: 240}, {x: 220, y: 240}, {x: 260, y: 260},
    {x: 150, y: 290}, {x: 200, y: 280}, {x: 250, y: 290},
  ];

  // Nerve path to brain
  const nervePath = `M 200 250 Q 200 200 200 140 Q 250 100 300 80`;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="signalGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="tongueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF6B6B" />
          <stop offset="100%" stopColor="#E84393" />
        </linearGradient>
      </defs>
      {/* Tongue */}
      <path d={tonguePath} fill="url(#tongueGrad)" stroke="#C0392B" strokeWidth="3" opacity="0.9" />
      {/* Taste buds texture */}
      <g opacity="0.3">
        {Array.from({length: 30}).map((_, i) => (
          <circle
            key={`bud-${i}`}
            cx={120 + (i % 10) * 18}
            cy={240 + Math.floor(i / 10) * 25}
            r={3}
            fill="#FF6B6B"
            opacity="0.4"
          />
        ))}
      </g>
      {/* TRPV1 Receptors â€” pulsing when activated */}
      <g>
        {receptors.map((r, i) => (
          <g key={`receptor-${i}`} transform={`translate(${r.x} ${r.y}) scale(${receptorPulse})`}>
            <circle r={12} fill={accent} opacity={0.3 * signalProgress} filter="url(#signalGlow)" />
            <circle r={8} fill={accent} opacity={0.6 * signalProgress} />
            <circle r={4} fill="#FFF" opacity={0.9 * signalProgress} />
          </g>
        ))}
        {/* Satu label saja + garis penunjuk; label di tiap reseptor saling menimpa. */}
        <g opacity={signalProgress}>
          <line x1="200" y1="280" x2="318" y2="300" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="200" cy="280" r="3" fill="#94A3B8" />
          <text x="324" y="306" fill={accent} fontSize="20" fontFamily={FONT} fontWeight="700" textAnchor="start">
            TRPV1
          </text>
        </g>
      </g>
      {/* Nerve fiber â€” animated signal traveling */}
      <g opacity={signalProgress}>
        <path d={nervePath} fill="none" stroke="#64748B" strokeWidth="8" strokeLinecap="round" opacity="0.3" />
        {/* Myelin sheath segments */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect
            key={`myelin-${i}`}
            x={196}
            y={120 + i * 18}
            width={8}
            height={12}
            rx={2}
            fill="#FFF"
            opacity="0.6"
          />
        ))}
        {/* Traveling action potential */}
        {[0, 1, 2].map((wave) => {
          const t = ((frame / 15 + wave / 3) % 1) * signalProgress;
          const nervePoints = [
            [200, 250], [200, 220], [200, 190], [200, 160], [200, 130],
            [220, 110], [240, 100], [270, 90], [300, 80],
          ];
          const idx = Math.min(Math.floor(t * (nervePoints.length - 1)), nervePoints.length - 2);
          const nextIdx = idx + 1;
          const localT = (t * (nervePoints.length - 1)) % 1;
          const x = nervePoints[idx][0] + (nervePoints[nextIdx][0] - nervePoints[idx][0]) * localT;
          const y = nervePoints[idx][1] + (nervePoints[nextIdx][1] - nervePoints[idx][1]) * localT;
          return (
            <g key={`wave-${wave}`} filter="url(#signalGlow)">
              <circle cx={x} cy={y} r={10} fill={accent} opacity={0.8} />
              <circle cx={x} cy={y} r={16} fill="none" stroke={accent} strokeWidth="2" opacity={0.5} />
            </g>
          );
        })}
      </g>
      {/* Brain receiving signal */}
      {showBrain && (
        <g opacity={interpolate(progress, [0.3, 0.5], [0, 1], { extrapolateLeft: 'clamp' })}>
          <ellipse cx="300" cy="80" rx="45" ry="35" fill="#1E293B" stroke="#A78BFA" strokeWidth="3" />
          <ellipse cx="280" cy="75" rx="15" ry="10" fill="#A78BFA" opacity="0.3" />
          <ellipse cx="320" cy="75" rx="15" ry="10" fill="#A78BFA" opacity="0.3" />
          {/* Alert flash */}
          <circle
            cx="300" cy="80"
            r={20 + 15 * Math.sin(frame / 1.5)}
            fill="none"
            stroke={accent}
            strokeWidth={3}
            opacity={0.5 + 0.3 * Math.sin(frame / 1.5)}
            filter="url(#signalGlow)"
          />
          <text x="300" y="130" fill={accent} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">"KEBAKARAN!"</text>
        </g>
      )}
      {/* Label */}
      <text x="200" y="370" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">capsaicin â†’ TRPV1 â†’ sinyal "panas" ke otak</text>
    </svg>
  );
}

// Bagian 2: Brain releasing endorphin + dopamine â€” "natural high"
function PedasBagian2Illustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const releaseProgress = interpolate(progress, [0.15, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const breath = Math.sin(frame * 0.06);

  // Brain hemispheres
  const leftHemisphere = `M 150 200 Q 80 160 60 200 Q 80 240 150 200`;
  const rightHemisphere = `M 250 200 Q 320 160 340 200 Q 320 240 250 200`;

  // Chemical structures (simplified)
  const endorphinColor = '#43E08A'; // green
  const dopamineColor = '#A78BFA'; // purple

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="chemGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="brainGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}20`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      {/* Brain outline with subtle glow */}
      <path d={leftHemisphere} fill="#0F172A" stroke="#334155" strokeWidth="2" opacity="0.8" filter="url(#brainGlow)" />
      <path d={rightHemisphere} fill="#0F172A" stroke="#334155" strokeWidth="2" opacity="0.8" filter="url(#brainGlow)" />
      {/* Corpus callosum */}
      <ellipse cx="200" cy="200" rx="12" ry="30" fill="#1E293B" stroke="#334155" strokeWidth="1" opacity="0.5" />

      {/* Endorphin release â€” left side (pain relief) */}
      <g opacity={releaseProgress}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + frame * 0.01;
          const radius = 80 + 20 * releaseProgress + 10 * Math.sin(frame / 3 + i);
          const x = 150 + radius * Math.cos(angle);
          const y = 200 + radius * 0.6 * Math.sin(angle);
          const delay = i * 0.1;
          return (
            <g key={`endo-${i}`} filter="url(#chemGlow)">
              <circle
                cx={x} cy={y}
                r={8 + 4 * Math.sin(frame / 2 + delay)}
                fill={endorphinColor}
                opacity={0.8 * releaseProgress}
              >
                <animate attributeName="r" values="6;12;6" dur="2s" repeatCount="indefinite" begin={`${delay}s`} />
              </circle>
              <circle cx={x} cy={y} r={18} fill="none" stroke={endorphinColor} strokeWidth="1.5" opacity={0.4 * releaseProgress}>
                <animate attributeName="r" values="10;25;10" dur="3s" repeatCount="indefinite" begin={`${delay}s`} />
              </circle>
              {/* Molecular hint */}
              <text x={x} y={y + 4} fill="#FFF" fontSize="10" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={0.9}>END</text>
            </g>
          );
        })}
        <text x="150" y="100" fill={endorphinColor} fontSize="20" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={releaseProgress}>
          ENDORPHIN ðŸ›¡ï¸
        </text>
        <text x="150" y="125" fill="#94A3B8" fontSize="16" fontFamily={FONT} textAnchor="middle" opacity={releaseProgress * 0.8}>
          penghilang sakit alami
        </text>
      </g>

      {/* Dopamine release â€” right side (pleasure/reward) */}
      <g opacity={releaseProgress}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + frame * 0.015 + Math.PI / 6;
          const radius = 80 + 20 * releaseProgress + 10 * Math.sin(frame / 2.5 + i);
          const x = 250 + radius * Math.cos(angle);
          const y = 200 + radius * 0.6 * Math.sin(angle);
          const delay = i * 0.12;
          return (
            <g key={`dopa-${i}`} filter="url(#chemGlow)">
              <circle
                cx={x} cy={y}
                r={8 + 4 * Math.sin(frame / 1.8 + delay)}
                fill={dopamineColor}
                opacity={0.8 * releaseProgress}
              >
                <animate attributeName="r" values="6;12;6" dur="1.8s" repeatCount="indefinite" begin={`${delay}s`} />
              </circle>
              <circle cx={x} cy={y} r={18} fill="none" stroke={dopamineColor} strokeWidth="1.5" opacity={0.4 * releaseProgress}>
                <animate attributeName="r" values="10;25;10" dur="2.5s" repeatCount="indefinite" begin={`${delay}s`} />
              </circle>
              <text x={x} y={y + 4} fill="#FFF" fontSize="10" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={0.9}>DOP</text>
            </g>
          );
        })}
        <text x="250" y="100" fill={dopamineColor} fontSize="20" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={releaseProgress}>
          DOPAMINE âš¡
        </text>
        <text x="250" y="125" fill="#94A3B8" fontSize="16" fontFamily={FONT} textAnchor="middle" opacity={releaseProgress * 0.8}>
          hormon kenikmatan
        </text>
      </g>

      {/* "Pain" input coming in from bottom */}
      <g opacity={interpolate(progress, [0, 0.3], [1, 0.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
        <path d="M 200 350 Q 200 300 200 250" fill="none" stroke="#FF4D6A" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 5" opacity="0.6">
          <animate attributeName="stroke-dashoffset" values="0;30;0" dur="1s" repeatCount="indefinite" />
        </path>
        <text x="200" y="370" fill="#FF4D6A" fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">SINYAL "SAKIT"</text>
      </g>

      {/* Reward pathway arrow */}
      <g opacity={releaseProgress}>
        <path d="M 150 200 Q 200 160 250 200" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="15 10" opacity="0.5" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" values="0;50;0" dur="2s" repeatCount="indefinite" />
        </path>
        <polygon points="250,200 235,190 235,210" fill={accent} opacity="0.7" />
        <text x="200" y="150" fill={accent} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">REWARD PATHWAY</text>
      </g>

      {/* Label */}
      <text x="200" y="350" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">sakit â†’ endorphin + dopamine = "high" gratis</text>
    </svg>
  );
}

// Bagian 3: Tolerance graph â€” rising tolerance, need more spice for same hit
function PedasBagian3Illustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const graphProgress = interpolate(progress, [0.1, 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulse = 1 + 0.03 * Math.sin(frame / 4);

  // Data points: x = frequency of eating spicy, y = tolerance level
  const basePoints = [
    {x: 0, y: 1, label: 'Pertama kali'},
    {x: 1, y: 2, label: 'Minggu 1'},
    {x: 2, y: 4, label: 'Bulan 1'},
    {x: 3, y: 6, label: 'Bulan 3'},
    {x: 4, y: 8, label: 'Bulan 6'},
    {x: 5, y: 10, label: 'Toleransi tinggi'},
  ];

  // Dopamine response curve (inverted U, then flat)
  const dopaminePoints = [
    {x: 0, y: 10},
    {x: 1, y: 9},
    {x: 2, y: 7},
    {x: 3, y: 5},
    {x: 4, y: 4},
    {x: 5, y: 3},
  ];

  const mapX = (x: number) => 60 + x * 56;
  const mapY = (y: number) => 300 - y * 22;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center' }}>
      <defs>
        <filter id="graphGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="toleranceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#43E08A" />
          <stop offset="50%" stopColor={accent} />
          <stop offset="100%" stopColor="#FF4D6A" />
        </linearGradient>
        <linearGradient id="dopamineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {/* Grid */}
      <g stroke="#1E293B" strokeWidth="1" opacity="0.5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={`v-${i}`} x1={mapX(i)} y1={60} x2={mapX(i)} y2={310} strokeDasharray="4 4" />
        ))}
        {[2, 4, 6, 8, 10].map((i) => (
          <line key={`h-${i}`} x1={60} y1={mapY(i)} x2={340} y2={mapY(i)} strokeDasharray="4 4" />
        ))}
      </g>
      {/* Axes */}
      <g stroke="#475569" strokeWidth="2">
        <line x1={60} y1={60} x2={60} y2={310} />
        <line x1={60} y1={310} x2={340} y2={310} />
        {/* Y axis labels */}
        {[2, 4, 6, 8, 10].map((i) => (
          <text key={`yl-${i}`} x={45} y={mapY(i) + 5} fill="#94A3B8" fontSize="14" fontFamily={FONT} textAnchor="end">{i}</text>
        ))}
        {/* X axis labels â€” teks pendek, horizontal (vertical-rl bikin kepotong) */}
        {basePoints.map((p, i) => (
          <text key={`xl-${i}`} x={mapX(p.x)} y={330} fill="#94A3B8" fontSize="13" fontFamily={FONT} textAnchor="middle">
            {['0', '1', '3', '6', '9', '12'][i]}
          </text>
        ))}
        <text x={200} y={352} fill="#64748B" fontSize="12" fontFamily={FONT} textAnchor="middle">bulan</text>
      </g>
      {/* Tolerance curve â€” rising */}
      <g opacity={graphProgress} filter="url(#graphGlow)">
        <path
          d={`M ${basePoints.map((p, i) => {
            const x = mapX(p.x);
            const y = mapY(p.y * graphProgress);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ')}`}
          fill="none"
          stroke="url(#toleranceGrad)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - graphProgress}
        />
        {/* Data points */}
        {basePoints.map((p, i) => {
          const show = graphProgress > i / basePoints.length;
          const x = mapX(p.x);
          const y = mapY(p.y * graphProgress);
          return (
            <g key={`pt-${i}`} opacity={show ? 1 : 0}>
              <circle cx={x} cy={y} r={8} fill="url(#toleranceGrad)" stroke="#0A0E14" strokeWidth="3" />
              <circle cx={x} cy={y} r={14} fill="none" stroke={accent} strokeWidth="2" opacity={0.5}>
                <animate attributeName="r" values="10;18;10" dur="2s" repeatCount="indefinite" begin={`${i * 0.2}s`} />
              </circle>
            </g>
          );
        })}
      </g>
      {/* Dopamine response curve â€” declining */}
      <g opacity={graphProgress * 0.8} filter="url(#graphGlow)">
        <path
          d={`M ${dopaminePoints.map((p, i) => {
            const x = mapX(p.x);
            const y = mapY(p.y * (1 - graphProgress * 0.5) + 3 * graphProgress * 0.5);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ')}`}
          fill="none"
          stroke="url(#dopamineGrad)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="8 6"
          opacity={0.7}
          pathLength={1}
          strokeDashoffset={1 - graphProgress}
        />
      </g>
      {/* Legend */}
      <g opacity={graphProgress}>
        <g transform="translate(60, 40)">
          <line x1={0} y1={0} x2={30} y2={0} stroke="url(#toleranceGrad)" strokeWidth={4} />
          <text x={40} y={5} fill="#E2E8F0" fontSize="16" fontFamily={FONT}>Toleransi Capsaicin â†—</text>
        </g>
        <g transform="translate(60, 65)">
          <line x1={0} y1={0} x2={30} y2={0} stroke="url(#dopamineGrad)" strokeWidth={3} strokeDasharray="8 6" />
          <text x={40} y={5} fill="#E2E8F0" fontSize="16" fontFamily={FONT}>Respons Dopamine â†˜</text>
        </g>
      </g>
      {/* Warning zone */}
      {graphProgress > 0.7 && (
        <g filter="url(#graphGlow)">
          <rect x={mapX(4)} y={60} width={mapX(5) - mapX(4)} height={250} fill="#FF4D6A" opacity="0.1" />
          <text x={mapX(4.5)} y={100} fill="#FF4D6A" fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">ZONA GASTRITIS</text>
          <text x={mapX(4.5)} y={125} fill="#FF4D6A" fontSize="14" fontFamily={FONT} textAnchor="middle" opacity="0.8">Risiko tinggi</text>
        </g>
      )}
      {/* Label */}
      <text x="200" y="378" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="600" textAnchor="middle">makin sering â†’ toleransi naik</text>
    </svg>
  );
}

// Bagian 4: Social/Psychological â€” benign masochism + social identity
function PedasBagian4Illustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const socialProgress = interpolate(progress, [0.1, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bounce = Math.sin(frame / 3) * 3;

  // Three characters eating spicy together
  const characters = [
    {x: 100, label: 'Level 5', color: '#60A5FA', role: 'pemula'},
    {x: 200, label: 'Level 10', color: '#A78BFA', role: 'biasa'},
    {x: 300, label: 'Level 15', color: '#FBBF24', role: 'legenda'},
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <filter id="socialGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="auraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}30`} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      {/* Table */}
      <ellipse cx="200" cy="350" rx="180" ry="30" fill="#1E293B" stroke="#334155" strokeWidth="2" opacity="0.5" />
      <rect x="50" y="220" width="300" height="130" rx="10" fill="#0D1420" stroke="#334155" strokeWidth="1" opacity="0.6" />

      {/* Shared sambal bowl in center */}
      <g opacity={socialProgress} transform={`translate(200, 260)`}>
        <ellipse cx="0" cy="10" rx="40" ry="15" fill="#FF4D6A" opacity="0.9" filter="url(#socialGlow)" />
        <ellipse cx="0" cy="0" rx="35" ry="12" fill="#FF6B35" />
        <text x="0" y="5" fill="#FFF" fontSize="14" fontFamily={FONT} fontWeight="800" textAnchor="middle">SAMBAL</text>
        {/* Steam */}
        {[0, 1, 2].map((i) => (
          <path
            key={`steam-${i}`}
            d="M 0 0 Q {-10 + i * 10} -20 {5 - i * 5} -40"
            fill="none"
            stroke="#FFF"
            strokeWidth="2"
            opacity="0.4"
            strokeLinecap="round"
          >
            <animate attributeName="d" values="M 0 0 Q {-10 + i * 10} -20 {5 - i * 5} -40; M 0 0 Q {-10 + i * 10} -30 {5 - i * 5} -50; M 0 0 Q {-10 + i * 10} -20 {5 - i * 5} -40" dur="2s" repeatCount="indefinite" begin={`${i * 0.3}s`} />
          </path>
        ))}
      </g>

      {/* Characters */}
      {characters.map((char, idx) => (
        <g key={char.x} opacity={socialProgress} transform={`translate(${char.x}, 220 + ${bounce * (idx % 2 === 0 ? 1 : -1)})`}>
          {/* Head */}
          <circle cx="0" cy="-60" r="35" fill="#334155" stroke={char.color} strokeWidth="3" filter="url(#socialGlow)" />
          {/* Face - expression based on level */}
          <g>
            {/* Eyes */}
            <circle cx="-12" cy="-68" r="5" fill="#FFF" />
            <circle cx="12" cy="-68" r="5" fill="#FFF" />
            <circle cx="-11" cy="-68" r="2" fill={char.color} />
            <circle cx="13" cy="-68" r="2" fill={char.color} />
            {/* Mouth - smiling for masochism enjoyment */}
            <path d="M -10 -50 Q 0 -40 10 -50" fill="none" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
            {/* Sweat drops for lower levels */}
            {idx < 2 && (
              <g opacity={0.7 + 0.3 * Math.sin(frame / 2 + idx)}>
                <circle cx={-25} cy={-40} r={3} fill="#60A5FA" />
                <circle cx={25} cy={-35} r={2.5} fill="#60A5FA" />
              </g>
            )}
            {/* Crown for legend */}
            {idx === 2 && (
              <g transform="translate(0, -95)">
                <path d="M -15 0 L -10 -15 L -5 0 L 0 -15 L 5 0 L 10 -15 L 15 0" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinejoin="round" />
                <circle cx="0" cy="-15" r="3" fill="#FBBF24" />
              </g>
            )}
          </g>
          {/* Body */}
          <ellipse cx="0" cy="10" rx="25" ry="35" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          {/* Label */}
          <text x="0" y="60" fill={char.color} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">{char.label}</text>
          <text x="0" y="80" fill="#94A3B8" fontSize="13" fontFamily={FONT} textAnchor="middle">{char.role}</text>
          {/* Speech bubbles */}
          {socialProgress > 0.5 && (
            <g opacity={interpolate(socialProgress, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp' })}>
              <ellipse cx={idx === 0 ? -45 : idx === 1 ? 0 : 45} cy="-100" rx="55" ry="25" fill="#0F172A" stroke={char.color} strokeWidth="2" />
              <text x={idx === 0 ? -45 : idx === 1 ? 0 : 45} y="-103" fill="#E2E8F0" fontSize="14" fontFamily={FONT} textAnchor="middle" fontWeight="600">
                {idx === 0 ? '"Pedes banget!"' : idx === 1 ? '"Lumayan~"' : '"Kurang pedes nih"'}
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Concept labels floating */}
      <g opacity={socialProgress} transform="translate(200, 60)">
        <g transform="translate(-80, 0)">
          <circle cx="0" cy="0" r="50" fill="url(#auraGrad)" stroke={accent} strokeWidth="2" strokeDasharray="6 4" opacity="0.5" />
          <text x="0" y="-10" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">BENIGN</text>
          <text x="0" y="12" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">MASOCHISM</text>
          <text x="0" y="38" fill="#94A3B8" fontSize="12" fontFamily={FONT} textAnchor="middle">nikmatin sakit aman</text>
        </g>
        <g transform="translate(80, 0)">
          <circle cx="0" cy="0" r="50" fill="url(#auraGrad)" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 4" opacity="0.5" />
          <text x="0" y="-10" fill="#FBBF24" fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">SOCIAL</text>
          <text x="0" y="12" fill="#FBBF24" fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">PROOF</text>
          <text x="0" y="38" fill="#94A3B8" fontSize="12" fontFamily={FONT} textAnchor="middle">"Temenku level 15"</text>
        </g>
      </g>

      {/* Label */}
      <text x="200" y="382" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="600" textAnchor="middle">kimia + psikologi + sosial</text>
    </svg>
  );
}

// CTA: Question mark with chili â€” "Level berapa kamu?"
function PedasCtaIllustration({ progress, accent }: { progress: number; accent: string }) {
  const frame = useCurrentFrame();
  const popIn = interpolate(progress, [0, 0.2], [0, 1], { extrapolateLeft: 'clamp' });
  const pulse = 1 + 0.1 * Math.sin(frame / 2);
  const rotate = Math.sin(frame / 4) * 5;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block', transform: `scale(${pulse * popIn}) rotate(${rotate}deg)`, transformOrigin: 'center center' }}>
      <defs>
        <filter id="ctaGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="ctaChiliGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#CC0000" />
        </radialGradient>
        <linearGradient id="ctaQGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {/* Big question mark */}
      <path
        d="M 200 60 Q 250 60 280 100 Q 280 140 240 160 Q 220 170 200 170 Q 180 170 160 150 Q 140 120 150 90 Q 160 70 200 60 M 200 200 L 200 220"
        fill="none"
        stroke="url(#ctaQGrad)"
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#ctaGlow)"
        opacity={0.9}
      />
      {/* Dot of question mark */}
      <circle cx="200" cy="235" r="14" fill="url(#ctaQGrad)" filter="url(#ctaGlow)" />
      {/* Chili peppers orbiting */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2 + frame * 0.02;
        const radius = 160;
        const x = 200 + radius * Math.cos(angle);
        const y = 140 + radius * 0.5 * Math.sin(angle);
        const chiliRot = angle + frame * 0.5;
        return (
          <g key={`orbit-${i}`} transform={`translate(${x} ${y}) rotate(${chiliRot * 180 / Math.PI}) scale(0.6)`}>
            <path d="M 0 -20 Q -15 0 0 40 Q 15 0 0 -20" fill="url(#ctaChiliGrad)" stroke={accent} strokeWidth="2" filter="url(#ctaGlow)" />
            <path d="M 0 -25 Q 5 -35 10 -30" fill="none" stroke="#43E08A" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      })}
      {/* Pulsing ring */}
      <circle
        cx="200" cy="140"
        r={180 + 20 * Math.sin(frame / 1.5)}
        fill="none"
        stroke={accent}
        strokeWidth="3"
        opacity={0.3 + 0.2 * Math.sin(frame / 1.5)}
        strokeDasharray="20 10"
      >
        <animate attributeName="stroke-dashoffset" values="0;60;0" dur="3s" repeatCount="indefinite" />
      </circle>
      {/* Level indicators */}
      {[1, 3, 5, 7, 10, 15].map((level) => {
        const angle = (level / 15) * Math.PI * 1.5 - Math.PI * 0.75;
        const radius = 130;
        const x = 200 + radius * Math.cos(angle);
        const y = 140 + radius * 0.5 * Math.sin(angle);
        return (
          <text
            key={`lvl-${level}`}
            x={x} y={y}
            fill={level >= 10 ? '#FBBF24' : level >= 5 ? '#A78BFA' : '#60A5FA'}
            fontSize={level >= 10 ? 20 : 16}
            fontFamily={FONT}
            fontWeight={level >= 10 ? 900 : 600}
            textAnchor="middle"
            opacity={0.8}
          >
            Lv.{level}
          </text>
        );
      })}
      {/* Label */}
      <text x="200" y="340" fill={accent} fontSize="24" fontFamily={FONT} fontWeight="700" textAnchor="middle" opacity={popIn}>LEVEL BERAPA KAMU?</text>
      <text x="200" y="370" fill="#94A3B8" fontSize="18" fontFamily={FONT} textAnchor="middle" opacity={popIn * 0.8}>Comment di bawah! ðŸ‘‡</text>
    </svg>
  );
}

// â”€â”€ generic visual components (kept, restyled) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function BigNumber({
  value,
  unit,
  accent,
  progress,
  to,
  suffix = '',
}: {
  value: string;
  unit: string;
  accent: string;
  progress: number;
  /** Kalau diisi, angka menghitung naik dari 0 â†’ to (efek "data masuk"). */
  to?: number;
  suffix?: string;
}) {
  const scale = interpolate(progress, [0, 0.12], [0.4, 1], { extrapolateLeft: 'clamp' });
  const opacity = interpolate(progress, [0, 0.12], [0, 1], { extrapolateLeft: 'clamp' });

  // Count-up: pakai easing supaya angka "berhenti" pas, bukan linear kaku.
  const countT = interpolate(progress, [0.02, 0.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = 1 - Math.pow(1 - countT, 3);
  const finalDisplay =
    typeof to === 'number' && Number.isFinite(to)
      ? `${Math.round(to).toLocaleString('id-ID')}${suffix}`
      : value;
  const display =
    typeof to === 'number' && Number.isFinite(to)
      ? `${Math.round(to * eased).toLocaleString('id-ID')}${suffix}`
      : value;

  // Ukuran mengikuti teks FINAL (bukan angka berjalan) supaya font tidak
  // melompat. Teks panjang dibiarkan wrap ke 2 baris, bukan keluar frame.
  const size =
    finalDisplay.length <= 6 ? 190 : finalDisplay.length <= 12 ? 144 : finalDisplay.length <= 20 ? 100 : 82;

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`, padding: '0 20px' }}>
      <span style={{ fontSize: size, fontWeight: 900, color: accent, letterSpacing: finalDisplay.length > 9 ? -4 : -2, lineHeight: 0.98, fontVariantNumeric: 'tabular-nums', fontFamily: FONT, textAlign: 'center', maxWidth: '100%', wordBreak: 'break-word' }}>
        {display}
      </span>
      <span style={{ fontSize: 46, color: INK, fontWeight: 600, marginTop: 28, fontFamily: FONT, letterSpacing: -0.5 }}>
        {unit}
      </span>
    </div>
  );
}

function PartLabel({
  label,
  caption,
  accent,
  progress,
}: {
  label: string;
  caption?: string;
  accent: string;
  progress: number;
}) {
  const opacity = interpolate(progress, [0, 0.15], [0, 1], { extrapolateLeft: 'clamp' });
  const y = interpolate(progress, [0, 0.15], [30, 0], { extrapolateLeft: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `translateY(${y}px)` }}>
      <span style={{ fontSize: 64, fontWeight: 900, color: INK, fontFamily: FONT, letterSpacing: -1 }}>{label}</span>
      {caption && <span style={{ fontSize: 38, color: accent, fontWeight: 600, marginTop: 14, fontFamily: FONT }}>{caption}</span>}
    </div>
  );
}

function Compare({
  a,
  b,
  accent,
  progress,
}: {
  a: string;
  b: string;
  accent: string;
  progress: number;
}) {
  const opacityA = interpolate(progress, [0, 0.25], [0, 1], { extrapolateLeft: 'clamp' });
  const opacityB = interpolate(progress, [0.25, 0.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `2px solid ${accent}40`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: opacityA, padding: 24, background: '#0D1420' }}>
        <span style={{ fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2 }}>A</span>
        <span style={{ fontSize: 34, color: INK, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3 }}>{a}</span>
      </div>
      <div style={{ flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `3px solid ${accent}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: opacityB, padding: 24, background: `linear-gradient(160deg, ${accent}18 0%, #0D1420 100%)` }}>
        <span style={{ fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2 }}>B</span>
        <span style={{ fontSize: 34, color: INK, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3 }}>{b}</span>
      </div>
    </div>
  );
}

function Checklist({
  items,
  accent,
  progress,
}: {
  items: string[];
  accent: string;
  progress: number;
}) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 30, padding: '0 70px' }}>
      {items.map((item, i) => {
        const reveal = interpolate(progress, [0.15 + i * 0.25, 0.3 + i * 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const x = interpolate(reveal, [0, 1], [-50, 0]);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: reveal, transform: `translateX(${x}px)` }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: BG }}>
              {i + 1}
            </div>
            <span style={{ fontSize: 40, color: INK, fontWeight: 600, fontFamily: FONT }}>{item}</span>
          </div>
        );
      })}
    </div>
  );
}

function ProductCard({
  nama,
  harga_kisaran,
  kelebihan,
  kekurangan,
  accent,
  progress,
}: {
  nama: string;
  harga_kisaran: string;
  kelebihan: string[];
  kekurangan: string[];
  accent: string;
  progress: number;
}) {
  const scale = interpolate(progress, [0, 0.15], [0.8, 1], { extrapolateLeft: 'clamp' });
  const opacity = interpolate(progress, [0, 0.15], [0, 1], { extrapolateLeft: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})` }}>
      <div style={{ width: '88%', maxWidth: 840, borderRadius: 16, border: `3px solid ${accent}`, background: '#0D1420', padding: 44 }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: INK, marginBottom: 10, fontFamily: FONT }}>{nama}</div>
        <div style={{ fontSize: 42, color: accent, fontWeight: 800, marginBottom: 28, fontFamily: FONT, letterSpacing: -0.5 }}>{harga_kisaran}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {kelebihan.map((k, i) => (
            <div key={`k-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ color: '#43E08A', fontSize: 34, fontWeight: 900, fontFamily: FONT }}>âœ“</span>
              <span style={{ fontSize: 32, color: INK, fontWeight: 500, fontFamily: FONT }}>{k}</span>
            </div>
          ))}
          {kekurangan.map((k, i) => (
            <div key={`x-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ color: '#FF4D6A', fontSize: 34, fontWeight: 900, fontFamily: FONT }}>âœ—</span>
              <span style={{ fontSize: 32, color: '#8A94A6', fontWeight: 500, fontFamily: FONT }}>{k}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Disclaimer({
  text,
  accent,
  progress,
}: {
  text: string;
  accent: string;
  progress: number;
}) {
  const opacity = interpolate(progress, [0.05, 0.4], [0, 1], { extrapolateLeft: 'clamp' });
  const y = interpolate(progress, [0.05, 0.4], [40, 0], { extrapolateLeft: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 70px', opacity, transform: `translateY(${y}px)` }}>
      <div style={{ fontSize: 34, color: '#8A94A6', fontWeight: 500, textAlign: 'center', lineHeight: 1.7, border: `2px solid ${accent}30`, borderRadius: 14, padding: '36px 44px', background: `${accent}0A`, fontFamily: FONT }}>
        {text}
      </div>
    </div>
  );
}

// â”€â”€ SVG illustrations: one distinct object per scene part â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Helper: animated light particles along a path
type RayTuple = [number, number, number, number];

// â”€â”€ enhanced scene components (kopi_bab specific) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SceneVisual({ beat, accent }: { beat: BedahBeat; accent: string }) {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const beatId = beat.id;
  
  // Particle background always active
  const particles = Array.from({length: 15}).map((_, i) => {
    const speed = 0.002 + i * 0.001;
    const x = (frame * speed + i * 17) % 1.2 - 0.1;
    const y = (Math.sin(frame * 0.01 + i * 2.1) + 1) / 2 * 1.2;
    const size = 2 + Math.sin(frame * 0.05 + i) * 1.5;
    return (
      <circle key={`bg-${i}`} cx={x * 1080} cy={y * 1920} r={size} 
        fill={accent} opacity={0.15 + 0.1 * Math.sin(frame/3 + i)} />
    );
  });

  switch (beatId) {
    case 's01': // cup + angka besar, tanpa teks ganda
      const bigScale = spring({frame, fps: 30, config: {damping: 15, stiffness: 100}});
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
          {particles}
          <div
            style={{
              fontSize: 230,
              fontWeight: 900,
              color: accent,
              lineHeight: 1,
              letterSpacing: -8,
              transform: `scale(${bigScale})`,
            }}
          >
            75%
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: 130,
              filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.45))',
              transform: `rotate(${Math.sin(frame * 0.06) * 6}deg)`,
            }}
          >
            â˜•
          </div>
        </AbsoluteFill>
      );

    case 's02': // Three mechanisms - slide in
      const slideX = spring({frame: frame - 10, fps: 30, config: {damping: 20, stiffness: 80}});
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 90px', fontFamily: FONT}}>
          {particles}
          {['ASAM KLOROGENIK', 'HORMON GASTRIN', 'REFLEKS GASTROKOLIK'].map((label, i) => (
            <div key={i} style={{
              opacity: spring({frame: frame - i * 15, fps: 30, config: {damping: 18}}),
              transform: `translateX(${(1 - spring({frame: frame - i * 15, fps: 30, config: {damping: 18}})) * -200}px)`,
              fontSize: 62, color: i === 0 ? accent : '#F4F7FB',
              fontWeight: i === 0 ? 800 : 600,
              marginBottom: 46, textAlign: 'center',
              transition: 'none'
            }}>
              {i + 1}. {label}
            </div>
          ))}
          <div style={{fontSize: 38, color: '#8A94A6', textAlign: 'center', marginTop: 20}}>
            Kafein = pemain cadangan
          </div>
        </AbsoluteFill>
      );

    case 's03': // Compare A vs B with wave
      const waveOffset = Math.sin(frame * 0.1) * 10;
      const appearA = spring({frame: frame - 10, fps: 30, config: {damping: 14}});
      const appearB = spring({frame: frame - 25, fps: 30, config: {damping: 14}});
      return (
        <AbsoluteFill style={{display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: 30, padding: '0 55px', fontFamily: FONT}}>
          {particles}
          <div style={{
            height: 600, borderRadius: 30,
            background: '#0D1420', border: `3px solid ${accent}30`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transform: `translateY(${waveOffset}px) scale(${appearA})`,
            opacity: appearA
          }}>
            <div style={{fontSize: 42, color: '#8A94A6', fontWeight: 700, textAlign: 'center'}}>TANPA KOPI</div>
            <div style={{fontSize: 58, color: '#8A94A6', marginTop: 26}}>âœ“ Normal</div>
          </div>
          <div style={{
            height: 600, borderRadius: 30,
            background: `linear-gradient(180deg, ${accent}20 0%, #0D1420 100%)`,
            border: `3px solid ${accent}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transform: `translateY(${-waveOffset}px) scale(${appearB})`,
            opacity: appearB
          }}>
            <div style={{fontSize: 42, color: accent, fontWeight: 800, textAlign: 'center'}}>PAKAI KOPI</div>
            <div style={{fontSize: 56, color: '#FFF', marginTop: 26}}>Asam â†‘</div>
            <div style={{fontSize: 40, color: accent, marginTop: 10}}>Peristaltik â†‘</div>
          </div>
        </AbsoluteFill>
      );

    case 's04': // Gastrin path + signal wave
      const signalPulse = Math.sin(frame * 0.15) * 5;
      const pathAppear = spring({frame: frame - 20, fps: 30, config: {damping: 12}});
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
          {particles}
          {/* Simplified stomach â†’ colon diagram */}
          <svg viewBox="0 0 620 400" width="620" height="400" style={{opacity: pathAppear, fontFamily: FONT}}>
            <path d="M 120 250 Q 120 140 220 150" fill="none" stroke={accent} strokeWidth="8"
              strokeDasharray="1000" strokeDashoffset={1000 * (1 - pathAppear)} />
            <circle cx="220" cy="150" r={30 + signalPulse} fill="none" stroke={accent} strokeWidth="4" />
            <text x="220" y="80" fill={accent} fontSize="26" fontFamily={FONT} fontWeight="700" textAnchor="middle">Lambung</text>

            <path d="M 300 175 L 440 245" fill="none" stroke={accent} strokeWidth="8"
              strokeDasharray="15 10" strokeDashoffset={1000 * (1 - pathAppear)} />
            <text x="370" y="140" fill="#F4F7FB" fontSize="24" fontFamily={FONT} fontWeight="600" textAnchor="middle">Sinyal gastrin</text>

            <circle cx="470" cy="260" r={32 - signalPulse} fill={accent} opacity="0.3" />
            <text x="470" y="330" fill={accent} fontSize="26" fontFamily={FONT} fontWeight="700" textAnchor="middle">Usus besar</text>
            <text x="470" y="368" fill="#F4F7FB" fontSize="22" fontFamily={FONT} textAnchor="middle">Siapin ruang!</text>

            {/* Animated dots flowing along path */}
            {[0, 1, 2].map(i => {
              const t = ((frame * 0.02 + i * 0.33) % 1);
              const x = 300 + (440 - 300) * t;
              const y = 175 + (245 - 175) * t;
              return <circle key={i} cx={x} cy={y} r={8} fill="#FFF" opacity={1 - t * 0.5} />;
            })}
          </svg>
          <div style={{marginTop: 30, fontSize: 44, color: accent, fontWeight: 800, fontFamily: FONT}}>
            Dalam 4 menit
          </div>
        </AbsoluteFill>
      );

    case 's05': // Checklist with staggered animation
      const items = [
        {text: 'Kafein: blok adenosine â†’ kontraksi â†‘', delay: 0},
        {text: 'Decaf: tetap 50% efek', delay: 15},
        {text: 'Kafein = pembantu, bukan utama', delay: 30}
      ];
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 120px', fontFamily: FONT}}>
          {particles}
          {items.map((item, i) => {
            const appear = spring({frame: frame - item.delay - 10, fps: 30, config: {damping: 16}});
            const x = (1 - appear) * -150;
            return (
              <div key={i} style={{
                opacity: appear,
                transform: `translateX(${x}px)`,
                fontSize: 48, color: i === 2 ? accent : '#F4F7FB',
                fontWeight: i === 2 ? 800 : 600,
                marginBottom: 30, display: 'flex', alignItems: 'center', gap: 20
              }}>
                <span style={{fontSize: 40, color: accent}}>âœ“</span>
                {item.text}
              </div>
            );
          })}
        </AbsoluteFill>
      );

    case 's06': // Three types comparison
      const types = [
        {label: 'NORMAL', time: '4 min â†’ toilet', color: '#60A5FA'},
        {label: 'SENSITIF (IBS)', time: '1 min â†’ toilet', color: accent},
        {label: 'TOLERANSI TINGGI', time: 'nggak pengaruh', color: '#43E08A'}
      ];
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: FONT}}>
          {particles}
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 26, width: '100%', padding: '0 36px', boxSizing: 'border-box'}}>
            {types.map((t, i) => {
              const appear = spring({frame: frame - i * 20, fps: 30, config: {damping: 18}});
              return (
                <div key={i} style={{
                  height: 420, borderRadius: 20,
                  background: `linear-gradient(180deg, ${t.color}15 0%, #0D1420 100%)`,
                  border: `3px solid ${t.color}50`,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  opacity: appear, transform: `scale(${appear})`,
                  transformOrigin: 'center', padding: 14, boxSizing: 'border-box'
                }}>
                  <div style={{fontSize: 34, color: t.color, fontWeight: 800, marginBottom: 18, textAlign: 'center'}}>{t.label}</div>
                  <div style={{fontSize: 30, color: '#F4F7FB', textAlign: 'center'}}>{t.time}</div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      );

    case 's07': // Checklist with success marks
      const benefits = [
        'Trigger alami, bukan obat',
        'Efek cepat (4â€“30 menit)',
        'Bisa jadi rutinitas pagi'
      ];
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 100px', fontFamily: FONT}}>
          {particles}
          {benefits.map((b, i) => {
            const appear = spring({frame: frame - i * 20 - 15, fps: 30, config: {damping: 18}});
            return (
              <div key={i} style={{
                opacity: appear,
                transform: `translateX(${(1 - appear) * -100}px)`,
                fontSize: 52, color: '#F4F7FB', fontWeight: 700,
                marginBottom: 35, display: 'flex', alignItems: 'center', gap: 25
              }}>
                <span style={{fontSize: 44, color: '#43E08A'}}>âœ“</span>
                {b}
              </div>
            );
          })}
        </AbsoluteFill>
      );

    case 's08': // Product card with subtle float
      const floatY = Math.sin(frame * 0.03) * 8;
      const appear = spring({frame, fps: 30, config: {damping: 14}});
      return (
        <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
          {particles}
          <div style={{
            width: 880, borderRadius: 30,
            background: `linear-gradient(135deg, ${accent}15 0%, #0D1420 100%)`,
            border: `3px solid ${accent}40`,
            padding: '60px',
            opacity: appear,
            transform: `scale(${appear}) translateY(${floatY}px)`,
            transformOrigin: 'center'
          }}>
            <div style={{fontSize: 50, color: accent, fontWeight: 900, marginBottom: 36}}>Gratis</div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
              {['Timing: 30 menit setelah makan', 'Dark roast = lebih aman', 'Makan dulu, minum baru'].map((k, i) => (
                <div key={i} style={{fontSize: 38, color: '#F4F7FB', display: 'flex', alignItems: 'center', gap: 15}}>
                  <span style={{color: '#43E08A', fontSize: 32}}>âœ“</span> {k}
                </div>
              ))}
            </div>
          </div>
        </AbsoluteFill>
      );

    case 's09': // disclaimer: pakai komponen Disclaimer generik (teks dari data)
      return null;

    default:
      return null;
  }
};

// â”€â”€ layout / motion helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type Topic = 'kacamata' | 'pedas' | 'kopi';

const topicOf = (meta: BedahMeta): Topic => {
  const j = (meta.judul || '').toLowerCase();
  if (j.includes('kopi')) return 'kopi';
  if (j.includes('pedas')) return 'pedas';
  return 'kacamata';
};

// Output LLM sering membawa sisa markdown "**" â€” jangan pernah tampil di layar.
const cleanText = (s?: string) => (s ?? '').replace(/\*{1,3}/g, '').replace(/\s+/g, ' ').trim();

const headlineSize = (t: string) =>
  t.length <= 14 ? 92 : t.length <= 22 ? 82 : t.length <= 32 ? 70 : 60;

const clampSentence = (s: string, max = 140) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 40 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + 'â€¦';
};

function WordsIn({text, delay = 0, style}: {text: string; delay?: number; style?: React.CSSProperties}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span style={style}>
      {words.map((w, i) => {
        const s = spring({frame: frame - delay - i * 3, fps, config: {damping: 18, stiffness: 170}});
        return (
          <span
            key={`${w}-${i}`}
            style={{display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 26}px)`}}
          >
            {w}&nbsp;
          </span>
        );
      })}
    </span>
  );
}

// Background berlapis: grid bergerak lambat + dua orb dengan kecepatan beda.
// Ini yang bikin frame terasa "punya kamera", bukan slide statis.
function SceneBackdrop({accent, frame, variant}: {accent: string; frame: number; variant: number}) {
  return (
    <>
      <AbsoluteFill
        style={{background: 'radial-gradient(110% 80% at 50% 32%, #131C2B 0%, #0B111A 52%, #06090F 100%)'}}
      />
      <div
        style={{
          position: 'absolute',
          inset: -240,
          backgroundImage: `linear-gradient(${accent}12 1px, transparent 1px), linear-gradient(90deg, ${accent}12 1px, transparent 1px)`,
          backgroundSize: '108px 108px',
          transform: `translate3d(${Math.sin(frame / 110) * 14}px, ${-frame * 0.22}px, 0) rotate(${variant * 0.18}deg)`,
          opacity: 0.5,
          maskImage: 'radial-gradient(70% 60% at 50% 42%, #000 0%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(70% 60% at 50% 42%, #000 0%, transparent 78%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: variant % 2 === 0 ? -160 : undefined,
          right: variant % 2 === 1 ? -160 : undefined,
          top: 120,
          width: 620,
          height: 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}22 0%, transparent 65%)`,
          filter: 'blur(42px)',
          transform: `translateY(${Math.sin(frame / 80) * 18}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: variant % 2 === 1 ? -120 : undefined,
          right: variant % 2 === 0 ? -120 : undefined,
          bottom: 200,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}14 0%, transparent 68%)`,
          filter: 'blur(48px)',
          transform: `translateY(${Math.cos(frame / 95) * 22}px)`,
        }}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(100% 70% at 50% 45%, transparent 55%, #05070C 100%)'}}
      />
    </>
  );
}

// â”€â”€ main Bedah component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type BedahProps = {
  meta: BedahMeta;
  beats: BedahBeat[];
  pilihan_kita?: PilihanKita[];
};

// Ilustrasi dipilih berdasarkan TOPIK + scene_type, bukan teks kalimat.
// Versi lama memakai beat.text.includes(...) sehingga video pedas menampilkan
// diagram mata dan kacamata.
function SceneIllustration({
  beat,
  progress,
  accent,
  topic,
}: {
  beat: BedahBeat;
  progress: number;
  accent: string;
  topic: Topic;
}) {
  if (topic === 'kopi') return null;

  if (topic === 'pedas') {
    switch (beat.scene_type) {
      case 'hook':
        return <PedasHookIllustration progress={progress} accent={accent} />;
      case 'bagian_1':
        return <PedasBagian1Illustration progress={progress} accent={accent} />;
      case 'bagian_2':
        return <PedasBagian2Illustration progress={progress} accent={accent} />;
      case 'bagian_3':
        return <PedasBagian3Illustration progress={progress} accent={accent} />;
      case 'bagian_4':
        return <PedasBagian4Illustration progress={progress} accent={accent} />;
      case 'cta_disclaimer':
        return <PedasCtaIllustration progress={progress} accent={accent} />;
      default:
        return null;
    }
  }

  switch (beat.scene_type) {
    case 'masalah':
      return <BlurFocusIllustration progress={progress} accent={accent} />;
    case 'bagian_1':
      return <CorneaIllustration progress={progress} accent={accent} />;
    case 'bagian_2':
      return <LensIllustration progress={progress} accent={accent} />;
    case 'bagian_3':
      return <RetinaIllustration progress={progress} accent={accent} />;
    case 'bagian_4':
    case 'bagian_5':
      return <GlassesIllustration progress={progress} accent={accent} />;
    default:
      return null;
  }
}

export const audioSrcOf = (beat: BedahBeat, meta: BedahMeta): string | null => {
  const raw = beat.audio_file;
  if (!raw) return null;
  const clean = raw.replace(/^\/+/, '');
  if (!meta.slug) return clean;
  if (clean.startsWith(`audio/${meta.slug}/`)) return clean;
  const file = clean.split('/').pop();
  return file ? `audio/${meta.slug}/${file}` : null;
};

export const Bedah: React.FC<BedahProps> = ({ meta, beats, pilihan_kita }) => {
  const { fps, width, height } = useVideoConfig();
  // Durasi WAJIB memakai sceneFrames (VO + head + tail). Versi lama memakai
  // audio_duration_frames saja, sehingga total komposisi lebih panjang dari
  // isinya: muncul ekor hitam 7-8 detik dan VO antar scene saling menimpa.
  const durations: number[] = beats.map((b) => sceneFrames(b, fps));

  // Pick transition style based on scene type for variety
  const getTransition = (fromType: string, toType: string) => {
    const pairs: Array<[string, string, {presentation: any; timing: any}]> = [
      // Kacamata transitions
      ['hook', 'masalah', {presentation: wipe({direction: 'from-left'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['masalah', 'bagian_1', {presentation: fade({}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_1', 'bagian_2', {presentation: slide({direction: 'from-right'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_2', 'bagian_3', {presentation: flip({direction: 'from-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_3', 'bagian_4', {presentation: wipe({direction: 'from-top'}), timing: springTiming({config: {damping: 190}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_4', 'kenapa_penting', {presentation: fade({}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['kenapa_penting', 'pilihan_kita', {presentation: slide({direction: 'from-bottom'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['pilihan_kita', 'cta_disclaimer', {presentation: clockWipe({width, height}), timing: springTiming({config: {damping: 220}, durationInFrames: TRANSITION_FRAMES})}],
      // Pedas transitions
      ['hook', 'bagian_1', {presentation: wipe({direction: 'from-left'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_1', 'bagian_2', {presentation: flip({direction: 'from-right'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_2', 'bagian_3', {presentation: slide({direction: 'from-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_3', 'bagian_4', {presentation: wipe({direction: 'from-top'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_4', 'cta_disclaimer', {presentation: fade({}), timing: springTiming({config: {damping: 220}, durationInFrames: TRANSITION_FRAMES})}],
    ];
    const match = pairs.find(([from, to]) => from === fromType && to === toType);
    if (match) return match[2];
    return {presentation: wipe({direction: 'from-bottom-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})};
  };

  return (
    <TransitionSeries>
      {beats.map((beat, i) => {
        const audioSrc = audioSrcOf(beat, meta);
        const audioLen = voiceFrames(beat, fps);
        return (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={durations[i]}>
              <SceneContent
                beat={beat}
                meta={meta}
                accent={ACCENTS[beat.scene_type] ?? ACCENTS.hook}
                index={i}
                total={beats.length}
              />
              {audioSrc && (
                <Sequence from={AUDIO_LEAD} durationInFrames={audioLen}>
                  <Audio
                    src={staticFile(audioSrc)}
                    volume={(f) =>
                      interpolate(
                        f,
                        [0, 4, Math.max(5, audioLen - 9), audioLen],
                        [0, 1, 1, 0],
                        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
                      )
                    }
                  />
                </Sequence>
              )}
            </TransitionSeries.Sequence>
            {i < beats.length - 1 && (() => {
              const nextBeat = beats[i + 1];
              const trans = getTransition(beat.scene_type, nextBeat.scene_type);
              return (
                <TransitionSeries.Transition
                  presentation={trans.presentation}
                  timing={trans.timing}
                />
              );
            })()}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};

const SceneContent: React.FC<{
  beat: BedahBeat;
  meta: BedahMeta;
  accent: string;
  index: number;
  total: number;
}> = ({beat, meta, accent, index, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const audioDur = Math.max(1, voiceFrames(beat, fps));
  const sceneDur = sceneFrames(beat, fps);
  const progress = Math.min(frame / audioDur, 1);
  const topic = topicOf(meta);

  const inT = spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const subSpring = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 18, stiffness: 150}});
  const exit = interpolate(frame, [Math.max(0, sceneDur - 26), Math.max(1, sceneDur - 10)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const vProps = (beat.visual?.props ?? {}) as Record<string, unknown>;
  const hasOwnVisual = Boolean(beat.scene_visual);
  const showIllustration =
    !hasOwnVisual &&
    ['masalah', 'bagian_1', 'bagian_2', 'bagian_3', 'bagian_4', 'bagian_5'].includes(beat.scene_type);
  const generic = !hasOwnVisual && !showIllustration ? beat.visual?.component : undefined;

  // Kamera: 4 gerakan bergantian supaya tidak monoton zoom in/out.
  const t = Math.min(1, frame / Math.max(1, sceneDur));
  const ease = t * t * (3 - 2 * t);
  const cameras = [
    `scale(${1 + 0.06 * ease}) translateY(${-12 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${-38 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${38 * ease}px)`,
    `scale(1.055) translateY(${16 * ease}px) rotate(${0.7 * ease}deg)`,
  ];
  const camera = cameras[index % cameras.length];

  const title = cleanText(beat.text);
  const sub = cleanText(beat.subtext);
  const caption = cleanText(beat.caption) || clampSentence(cleanText(beat.voiceover), 135);

  // Jangan tampilkan judul dua kali kalau visual sudah memuat teks yang sama.
  const duplicateTitle =
    beat.visual?.component === 'BigNumber' || (hasOwnVisual && beat.scene_type === 'hook');

  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: 'hidden'}}>
      <SceneBackdrop accent={accent} frame={frame} variant={index} />

      {/* Zona visual: 110 - 960 */}
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: 30,
          right: 30,
          height: 850,
          opacity: inT * exit,
          transform: camera,
          transformOrigin: '50% 45%',
          fontFamily: FONT,
          overflow: 'hidden',
        }}
      >
        {hasOwnVisual && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'scale(0.9) translateY(-18px)',
              transformOrigin: '50% 45%',
            }}
          >
            <SceneVisual beat={beat} accent={accent} />
          </div>
        )}
        {showIllustration && (
          <div style={{position: 'absolute', inset: 0}}>
            <SceneIllustration beat={beat} progress={progress} accent={accent} topic={topic} />
          </div>
        )}
        {generic && (
          <div style={{position: 'absolute', inset: 0}}>
            {generic === 'BigNumber' && (
              <BigNumber
                value={title}
                unit={(vProps.unit as string) ?? ''}
                accent={accent}
                progress={progress}
                to={typeof vProps.to === 'number' ? (vProps.to as number) : undefined}
                suffix={(vProps.suffix as string) ?? ''}
              />
            )}
            {generic === 'PartLabel' && (
              <PartLabel
                label={(vProps.label as string) ?? title}
                caption={vProps.caption as string | undefined}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Compare' && (
              <Compare
                a={(vProps.a as string) ?? ''}
                b={(vProps.b as string) ?? ''}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Checklist' && (
              <Checklist items={(vProps.items as string[]) ?? []} accent={accent} progress={progress} />
            )}
            {generic === 'ProductCard' && (
              <ProductCard
                nama={(vProps.nama as string) ?? title}
                harga_kisaran={(vProps.harga_kisaran as string) ?? ''}
                kelebihan={(vProps.kelebihan as string[]) ?? []}
                kekurangan={(vProps.kekurangan as string[]) ?? []}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Disclaimer' && (
              <Disclaimer text={(vProps.text as string) ?? sub} accent={accent} progress={progress} />
            )}
          </div>
        )}
      </div>

      {/* Zona judul: 1000 - 1300 */}
      <div style={{position: 'absolute', top: 1000, left: 56, right: 56, textAlign: 'center', opacity: exit}}>
        {!duplicateTitle && (
          <div
            style={{
              opacity: inT,
              fontSize: headlineSize(title),
              fontWeight: 900,
              color: INK,
              fontFamily: FONT,
              letterSpacing: -2.5,
              lineHeight: 1.03,
            }}
          >
            <WordsIn text={title} />
          </div>
        )}
        {sub && (
          <div
            style={{
              marginTop: duplicateTitle ? 0 : 20,
              fontSize: 36,
              color: accent,
              fontWeight: 700,
              fontFamily: FONT,
              lineHeight: 1.25,
              opacity: subSpring * exit,
              transform: `translateY(${interpolate(subSpring, [0, 1], [26, 0])}px)`,
            }}
          >
            {sub}
          </div>
        )}
      </div>

      {/* Zona caption: 1340 - bottom 230. Pakai caption pendek, bukan seluruh VO. */}
      <div
        style={{
          position: 'absolute',
          top: 1340,
          left: 74,
          right: 74,
          bottom: 230,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize: 33,
            lineHeight: 1.5,
            color: '#C7D0DE',
            fontFamily: FONT,
            textAlign: 'center',
            maxHeight: 300,
            overflow: 'hidden',
            opacity:
              interpolate(frame, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * exit,
            transform: `translateY(${interpolate(frame, [8, 18], [18, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          {caption}
        </div>
      </div>

      {/* Progress bar tipis, tanpa HUD ramai */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: '#0F1622'}}>
        <div
          style={{
            height: '100%',
            width: `${((index + t) / Math.max(1, total)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}66)`,
            boxShadow: `0 0 14px ${accent}77`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};


