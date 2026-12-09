import {useCurrentFrame, AbsoluteFill, interpolate, spring, useVideoConfig, Audio, Sequence} from 'remotion';
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';

export type Beat = {
  text: string;
  subtext?: string;
  narration?: string;
  captions?: string[];
  duration_frames?: number;
  visual?: string;
  audio_file?: string;
  audio_data_url?: string;
  sfx_url?: string | string[];
  icon?: string;
};

type ShortsProps = {
  beats?: Beat[];
  loop?: boolean;
};

const DEFAULT_BEATS: Beat[] = [
  {text: 'PRODUK', subtext: 'Yang kamu pakai setiap hari', duration_frames: 90},
  {text: 'FISIKA', subtext: 'Dibalik yang terlihat sederhana', duration_frames: 90},
  {text: 'DESAIN', subtext: 'Bukan sulap, tapi logika', duration_frames: 90},
];

const THEMES = [
  {bg1:'#0d1117', bg2:'#0d1a2e', accent:'#f59e0b', glow:'#f59e0b50', icon:'🏦'},
  {bg1:'#0d1117', bg2:'#0d2a1a', accent:'#10b981', glow:'#10b98150', icon:'⚡'},
  {bg1:'#0d1117', bg2:'#1a0d30', accent:'#a78bfa', glow:'#a78bfa50', icon:'📄'},
  {bg1:'#1a0d0d', bg2:'#300d0d', accent:'#f87171', glow:'#f8717150', icon:'🌐'},
  {bg1:'#0d1117', bg2:'#0d1a30', accent:'#60a5fa', glow:'#60a5fa50', icon:'🔐'},
  {bg1:'#1a1a0d', bg2:'#302a0d', accent:'#fbbf24', glow:'#fbbf2450', icon:'⛏️'},
  {bg1:'#0d0d1a', bg2:'#0d0d2e', accent:'#22d3ee', glow:'#22d3ee50', icon:'💰'},
  {bg1:'#1a0d1a', bg2:'#2e0d2e', accent:'#e879f9', glow:'#e879f950', icon:'⚖️'},
  {bg1:'#0d1a1a', bg2:'#0d2e2e', accent:'#2dd4bf', glow:'#2dd4bf50', icon:'📡'},
  {bg1:'#17171f', bg2:'#1a1a30', accent:'#818cf8', glow:'#818cf850', icon:'🧩'},
  {bg1:'#1f1a0d', bg2:'#302d0d', accent:'#fb923c', glow:'#fb923c50', icon:'🎯'},
  {bg1:'#111111', bg2:'#1a1a1a', accent:'#94a3b8', glow:'#94a3b850', icon:'📚'},
];

function ParticleField({t, idx}: {t: number; idx: number}) {
  const theme = THEMES[idx % THEMES.length];
  const seeds = useMemo(() => Array.from({length: 12}, (_, i) => ({
    x: ((idx*37+i*71)%1000)/10,
    y: ((idx*53+i*43)%900)/10,
    w: 6+(i*13)%24,
    h: i%3===0 ? (6+(i*13)%24) : 1,
    vx: (((i*17)%5)-2)*0.05,
    vy: (((i*23)%5)-2)*0.03,
    rot: (i*41)%360,
    kind: i%4,
  })), [idx]);

  return (
    <div style={{position:'absolute',inset:0,overflow:'hidden',pointerEvents:'none'}}>
      {seeds.map((s,i) => {
        const x=((s.x+s.vx*t*60)%100+100)%100;
        const y=((s.y+s.vy*t*60)%100+100)%100;
        const rot=s.rot+t*12;
        return (
          <div key={i} style={{
            position:'absolute',
            left:`${x}%`, top:`${y}%`,
            width:s.w, height:s.h,
            borderRadius: s.kind===0?'50%':s.kind===1?'2px':'4px',
            border: `1px solid ${theme.accent}`,
            background: s.kind===0?theme.accent+'18':'transparent',
            transform: `rotate(${rot}deg)`,
            opacity: 0.18+(s.w/40)*0.08,
          }}/>
        );
      })}
    </div>
  );
}

// Real 3D hero object via @react-three/fiber
function HeroObject({idx, theme, frame, fps, sceneFrame}: {idx: number; theme: typeof THEMES[number]; frame: number; fps: number; sceneFrame: number}) {
  // Semua gerakan dihitung dari frame (bukan delta waktu) biar render Remotion deterministik.
  const geomKind = idx % 6;
  const t = frame / fps;
  const pop = spring({frame: sceneFrame, fps, config: {damping: 10, stiffness: 120}});
  const rotY = t * 0.6 + sceneFrame * 0.02;
  const rotX = Math.sin(t * 0.4) * 0.3;
  const scale = pop * (1 + Math.sin(t * 0.8) * 0.06);

  const color = theme.accent;
  const wireframe = geomKind % 2 === 0;

  let geometry: React.ReactNode;
  switch (geomKind) {
    case 0:
      geometry = <boxGeometry args={[0.9, 0.9, 0.9]} />; break;
    case 1:
      geometry = <torusGeometry args={[0.6, 0.22, 24, 48]} />; break;
    case 2:
      geometry = <octahedronGeometry args={[0.7]} />; break;
    case 3:
      geometry = <icosahedronGeometry args={[0.65]} />; break;
    case 4:
      geometry = <torusKnotGeometry args={[0.45, 0.15, 96, 16]} />; break;
    default:
      geometry = <dodecahedronGeometry args={[0.7]} />;
  }

  return (
    <group rotation={[rotX, rotY, 0]} scale={scale}>
      <mesh>
        {geometry}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          wireframe={wireframe}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>
      <pointLight position={[2, 2, 2]} intensity={1.5} color={color} />
      <pointLight position={[-2, -1, -2]} intensity={0.6} color="#ffffff" />
    </group>
  );
}

function Canvas3D({idx, theme, sceneFrame}: {idx: number; theme: typeof THEMES[number]; sceneFrame: number}) {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 3.2], fov: 45}} gl={{alpha: true, antialias: true}}>
        <ambientLight intensity={0.6} />
        <HeroObject idx={idx} theme={theme} frame={frame} fps={fps} sceneFrame={sceneFrame} />
      </ThreeCanvas>
    </div>
  );
}

export const Shorts: React.FC<ShortsProps> = ({beats = DEFAULT_BEATS, loop = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalDuration = beats.reduce((acc, b) => acc + (b.duration_frames || 120), 0);
  const totalScenes = beats.length;

  const currentSceneIndex = (() => {
    let acc = 0;
    const f = loop ? frame % totalDuration : frame;
    for (let i = 0; i < totalScenes; i++) {
      acc += beats[i].duration_frames || 120;
      if (f < acc) return i;
    }
    return totalScenes - 1;
  })();

  const beat = beats[currentSceneIndex];
  const dur = beat.duration_frames || 120;
  const sceneStart = beats.slice(0, currentSceneIndex).reduce((a, b) => a + (b.duration_frames || 120), 0);
  const loopFrame = loop ? frame % totalDuration : frame;
  const sceneFrame = loopFrame - sceneStart;
  const theme = THEMES[currentSceneIndex % THEMES.length];

  // smoother springs
  const entrance = spring({frame: sceneFrame, fps, config: {damping: 12, stiffness: 140}});
  const entrance2 = spring({frame: Math.max(0, sceneFrame - 4), fps, config: {damping: 15, stiffness: 190}});
  const exit = interpolate(sceneFrame, [dur - 26, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const textY = sceneFrame < 22 ? interpolate(entrance, [0, 1], [120, 0]) : sceneFrame > dur - 26 ? interpolate(exit, [0, 1], [0, -100]) : 0;
  const textScale = sceneFrame < 22 ? interpolate(entrance, [0, 1], [0.6, 1]) : 1;
  const textOpacity = sceneFrame < 22 ? interpolate(entrance, [0, 1], [0, 1]) : sceneFrame > dur - 26 ? exit : 1;

  const subY = sceneFrame < 26 ? interpolate(entrance2, [0, 1], [60, 0]) : 0;
  const subOpacity = sceneFrame < 26 ? interpolate(entrance2, [0, 1], [0, 1]) : sceneFrame > dur - 26 ? exit : 1;

  const iconScale = sceneFrame < 18 ? interpolate(entrance, [0, 1], [0.1, 1]) : 1;
  const iconBounce = sceneFrame < 38 && sceneFrame > 16 ? interpolate(sceneFrame, [16, 26, 38], [0, -28, 0]) : 0;

  const narrationOpacity = sceneFrame > 10 ? interpolate(sceneFrame, [10, 26], [0, 1]) : 0;
  const narrationY = sceneFrame > 10 ? interpolate(sceneFrame, [10, 26], [50, 0]) : 0;

  const progress = (loop ? frame % totalDuration : frame) / totalDuration;

  return (
    <AbsoluteFill style={{backgroundColor: '#060912', overflow: 'hidden'}}>
      {/* Background */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse at 20% 18%, ${theme.bg2} 0%, ${theme.bg1} 52%, #000 100%)`,
      }}/>

      {/* Glow orb */}
      <div style={{
        position: 'absolute', top: '12%', left: '50%',
        transform: `translate(-50%, 0) scale(${1 + (sceneFrame / dur) * 0.6})`,
        width: 700, height: 700, borderRadius: '50%',
        background: `radial-gradient(circle, ${theme.glow} 0%, transparent 65%)`,
        filter: 'blur(55px)',
      }}/>

      {/* Particles */}
      <ParticleField t={sceneFrame / dur} idx={currentSceneIndex}/>

      {/* Real 3D hero object */}
      <Canvas3D idx={currentSceneIndex} theme={theme} sceneFrame={sceneFrame}/>

      {/* Progress bar */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: '#1e293b'}}>
        <div style={{
          height: '100%', width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent}88)`,
          boxShadow: `0 0 16px ${theme.accent}`,
        }}/>
      </div>

      {/* Top accent */}
      <div style={{
        position: 'absolute', top: 4, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent}30)`,
      }}/>

      {/* Content */}
      <div style={{
        position: 'absolute', top: '14%', left: 40, right: 40, textAlign: 'center',
        opacity: textOpacity, transform: `translateY(${textY}px) scale(${textScale})`,
        transformStyle: 'preserve-3d', perspective: '800px',
      }}>
        <div style={{
          fontSize: 88, marginBottom: 20,
          transform: `scale(${iconScale}) translateY(${iconBounce}px) translateZ(40px)`,
          filter: `drop-shadow(0 0 35px ${theme.glow})`,
        }}>
          {beat.icon ?? theme.icon}
        </div>
        <div style={{
          fontSize: 100, fontWeight: 900, color: '#f1f5f9',
          fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: -3.5, lineHeight: 1,
          textShadow: `0 0 100px ${theme.glow}, 0 0 30px ${theme.accent}25, 0 4px 0 ${theme.accent}20`,
          marginBottom: beat.subtext ? 24 : 0,
          transform: 'translateZ(30px)',
        }}>
          {beat.text}
        </div>
        {beat.subtext && (
          <div style={{
            fontSize: 42, color: `${theme.accent}cc`,
            fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 600,
            opacity: subOpacity, transform: `translateY(${subY}px) translateZ(20px)`,
            letterSpacing: -0.5, textShadow: `0 0 25px ${theme.glow}`,
          }}>
            {beat.subtext}
          </div>
        )}
      </div>

      {/* Captions per-frasa */}
      {Array.isArray(beat.captions) && beat.captions.length > 0 && (
        <div style={{
          position: 'absolute', bottom: 148, left: 0, right: 0,
          textAlign: 'center',
          opacity: narrationOpacity, transform: `translateY(${narrationY}px)`,
        }}>
          {beat.captions.map((cap, ci) => (
            <div key={ci} style={{
              color: '#f1f5f9', fontSize: 42, lineHeight: 1.45,
              fontFamily: 'Inter, system-ui, sans-serif',
              textShadow: `0 0 20px ${theme.glow}`,
              margin: '0 auto',
              maxWidth: '85%',
            }}>{cap}</div>
          ))}
        </div>
      )}

      {/* Watermark */}
      <div style={{
        position: 'absolute', bottom: 56, left: 0, right: 0, textAlign: 'center',
        fontSize: 28, color: '#475569', fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: 600, letterSpacing: 3,
      }}>
        @ngontennih_bot
      </div>

      {/* VO audio per beat wrapped in Sequence */}
      {beats.map((b, idx) => {
        const start = beats.slice(0, idx).reduce((acc, curr) => acc + (curr.duration_frames || 120), 0);
        const duration = b.duration_frames || 120;
        const audioSrc = b.audio_data_url || b.audio_file;
        if (!audioSrc) return null;
        return (
          <Sequence key={idx} from={start} durationInFrames={duration}>
            <Audio src={audioSrc} />
          </Sequence>
        );
      })}

      {/* SFX ambient cues per beat */}
      {beats.map((b, idx) => {
        const sfxList = Array.isArray(b.sfx_url) ? b.sfx_url : b.sfx_url ? [b.sfx_url] : [];
        if (sfxList.length === 0) return null;
        const sfxStart = beats.slice(0, idx).reduce((acc, c) => acc + (c.duration_frames || 120), 0);
        return sfxList.map((sfx, sIdx) => (
          <Sequence key={idx + '-' + sIdx} from={sfxStart + 60} durationInFrames={80}>
            <Audio src={sfx} />
          </Sequence>
        ));
      })}
    </AbsoluteFill>
  );
};
