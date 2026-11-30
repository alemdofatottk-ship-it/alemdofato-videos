import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig,
  interpolate, spring, Easing,
} from 'remotion';

// ------------------------------------------------------------------ tipos
type Word = { w: string; t0: number; t1: number }; // frames
type Cap = { t0: number; t1: number; words: Word[] };
type Scene = { type: string; from: number; dur: number; [k: string]: any };
export type ShortProps = {
  accent: string; hot: string; scenes: Scene[]; caps: Cap[]; title: Word[];
  audio: string; total: number;
};

const FONT = `
@font-face{font-family:Anton;src:url(${staticFile('fonts/anton.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:300;src:url(${staticFile('fonts/inter-300.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:400;src:url(${staticFile('fonts/inter-400.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:600;src:url(${staticFile('fonts/inter-600.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:800;src:url(${staticFile('fonts/inter-800.woff2')}) format('woff2');}`;

const BG = '#060A13';
const WHITE = '#F5F3EE';
const MUTE = 'rgba(245,243,238,0.62)';
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const glow = (c: string, k = 1) =>
  `0 0 ${10 * k}px ${c}, 0 0 ${28 * k}px ${c}AA, 0 0 ${64 * k}px ${c}66`;

const useSpring = (delay = 0, damping = 15, mass = 0.8) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass } });
};

// ------------------------------------------------------------------ fundo
const Background: React.FC<{ accent: string; hot: string }> = ({ accent, hot }) => {
  const f = useCurrentFrame();
  const a = f / 30;
  const orbs = [
    { x: 22 + Math.sin(a * 0.35) * 12, y: 22 + Math.cos(a * 0.28) * 8, c: accent, r: 760, o: 0.16 },
    { x: 80 + Math.cos(a * 0.3) * 10, y: 70 + Math.sin(a * 0.25) * 10, c: hot, r: 680, o: 0.10 },
    { x: 55 + Math.sin(a * 0.2) * 20, y: 48, c: '#5B8CFF', r: 900, o: 0.06 },
  ];
  const dots = Array.from({ length: 34 }, (_, i) => {
    const sx = (i * 137.5) % 100; const sy = (i * 61.8 + f * (0.04 + (i % 5) * 0.012)) % 110 - 5;
    const tw = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(a * 1.3 + i));
    return { x: sx, y: 105 - sy, s: 3 + (i % 4) * 2, o: tw };
  });
  return (
    <AbsoluteFill style={{ background: BG }}>
      {orbs.map((o, i) => (
        <div key={i} style={{ position: 'absolute', left: `${o.x}%`, top: `${o.y}%`, width: o.r, height: o.r, marginLeft: -o.r / 2, marginTop: -o.r / 2, borderRadius: '50%', background: `radial-gradient(circle, ${o.c} 0%, transparent 68%)`, opacity: o.o }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.6px)', backgroundSize: '44px 44px', opacity: 0.55 }} />
      {dots.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, borderRadius: '50%', background: i % 3 === 0 ? accent : '#FFFFFF', opacity: d.o, boxShadow: `0 0 ${d.s * 3}px ${i % 3 === 0 ? accent : '#FFFFFF'}` }} />
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.75) 100%)' }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ texto brilhante (estilo Bioliptus)
const Shine: React.FC<{ text: string; color: string; size: number; delay?: number; style?: React.CSSProperties }> = ({ text, color, size, delay = 0, style }) => {
  const f = useCurrentFrame();
  const s = useSpring(delay, 14);
  const sweep = interpolate((f - delay - 10) % 90, [0, 40], [-60, 160], clamp);
  const pulse = 0.85 + 0.15 * Math.sin((f - delay) / 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block', transform: `scale(${0.86 + 0.14 * s})`, opacity: s, filter: `blur(${(1 - s) * 10}px)`, ...style }}>
      <div style={{ fontFamily: 'Anton', fontSize: size, lineHeight: 1.02, color, textTransform: 'uppercase', textShadow: glow(color, pulse), letterSpacing: 1 }}>{text}</div>
      <div style={{ position: 'absolute', inset: 0, fontFamily: 'Anton', fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: 1, color: 'transparent', backgroundImage: `linear-gradient(100deg, transparent ${sweep - 18}%, rgba(255,255,255,0.95) ${sweep}%, transparent ${sweep + 18}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>{text}</div>
    </div>
  );
};

const TopText: React.FC<{ small?: string; big?: string; color: string; size?: number }> = ({ small, big, color, size }) => {
  const s = useSpring(0, 16);
  const bigSize = size || (big && big.length > 16 ? 104 : big && big.length > 11 ? 124 : 150);
  return (
    <div style={{ position: 'absolute', top: 190, left: 70, right: 70, textAlign: 'center' }}>
      {small ? <div style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 50, color: WHITE, opacity: s, transform: `translateY(${(1 - s) * 24}px)`, letterSpacing: 0.5 }}>{small}</div> : null}
      {big ? <div style={{ marginTop: 10 }}><Shine text={big} color={color} size={bigSize} delay={4} /></div> : null}
    </div>
  );
};

// ------------------------------------------------------------------ elementos
const GlassCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; color: string }> = ({ children, style, color }) => (
  <div style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))', border: `2px solid ${color}55`, borderRadius: 34, boxShadow: `0 0 40px ${color}22, inset 0 1px 0 rgba(255,255,255,0.15)`, backdropFilter: 'blur(6px)', ...style }}>{children}</div>
);

const Chip: React.FC<{ text: string; color: string; delay?: number; solid?: boolean }> = ({ text, color, delay = 0, solid }) => {
  const s = useSpring(delay, 13);
  return (
    <div style={{ display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${0.9 + 0.1 * s})`, padding: '16px 30px', borderRadius: 60, border: `2px solid ${color}`, background: solid ? color : `${color}1A`, color: solid ? '#0B0F18' : WHITE, fontFamily: 'Inter', fontWeight: 800, fontSize: 38, letterSpacing: 0.5, boxShadow: `0 0 26px ${color}66`, margin: 8 }}>{text}</div>
  );
};

// ícones em linha, com traço sendo desenhado e brilho
const ICONS: Record<string, string[]> = {
  calendar: ['M60 70h280v260H60z', 'M60 140h280', 'M130 40v60', 'M270 40v60'],
  money: ['M40 110h320v180H40z', 'M200 200m-48 0a48 48 0 1 0 96 0a48 48 0 1 0 -96 0', 'M80 150v100', 'M320 150v100'],
  plane: ['M200 40c12 0 18 14 18 30v80l130 70v28l-130-36v86l40 30v22l-58-16-58 16v-22l40-30v-86l-130 36v-28l130-70v-80c0-16 6-30 18-30z'],
  trophy: ['M130 60h140v90a70 70 0 0 1-140 0z', 'M130 90H80a50 50 0 0 0 50 60', 'M270 90h50a50 50 0 0 1-50 60', 'M200 220v60', 'M140 340h120', 'M160 280h80v60h-80z'],
  candle: ['M160 170h80v190h-80z', 'M200 170v-30', 'M200 140c-30-30-10-70 0-90c10 20 30 60 0 90z'],
  doc: ['M100 40h150l60 60v260H100z', 'M250 40v60h60', 'M140 170h130', 'M140 220h130', 'M140 270h90'],
  building: ['M60 340h280', 'M80 140h240', 'M200 50L60 130h280z', 'M110 160v160', 'M170 160v160', 'M230 160v160', 'M290 160v160'],
  people: ['M140 140m-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0', 'M50 330c0-70 40-110 90-110s90 40 90 110', 'M270 160m-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0', 'M240 230c50-10 110 20 110 100'],
  shield: ['M200 40l140 50v90c0 90-60 150-140 180C120 330 60 270 60 180V90z', 'M200 130v90', 'M200 260v10'],
  clock: ['M200 200m-150 0a150 150 0 1 0 300 0a150 150 0 1 0 -300 0', 'M200 200V110', 'M200 200l70 40'],
  check: ['M80 210l80 80 160-170'],
  quote: ['M90 250c0-80 30-120 90-140', 'M90 250h70v-70H90z', 'M220 250c0-80 30-120 90-140', 'M220 250h70v-70h-70z'],
};
const Icon: React.FC<{ name: string; color: string; size?: number; delay?: number; rot?: number }> = ({ name, color, size = 420, delay = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - delay, [0, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ring = (f * 1.6) % 360;
  const pulse = 1 + 0.03 * Math.sin(f / 10);
  return (
    <div style={{ position: 'relative', width: size, height: size, transform: `scale(${pulse})` }}>
      <div style={{ position: 'absolute', inset: -30, borderRadius: '50%', background: `conic-gradient(from ${ring}deg, transparent 0deg, ${color}AA 60deg, transparent 140deg, transparent 360deg)`, WebkitMask: 'radial-gradient(circle, transparent 64%, #000 65%, #000 67%, transparent 68%)', mask: 'radial-gradient(circle, transparent 64%, #000 65%, #000 67%, transparent 68%)', opacity: k }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle, ${color}26 0%, transparent 70%)` }} />
      <svg viewBox="0 0 400 400" width={size} height={size} style={{ transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 26px ${color}88)` }}>
        {(ICONS[name] || ICONS.doc).map((d, i) => (
          <path key={i} d={d} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - interpolate(k, [i * 0.12, Math.min(1, i * 0.12 + 0.7)], [0, 1], clamp)} />
        ))}
      </svg>
    </div>
  );
};

const Photo: React.FC<{ src: string; label?: string; color: string; pos?: string }> = ({ src, label, color, pos }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const s = useSpring(0, 16);
  const zoom = interpolate(f, [0, durationInFrames], [1.12, 1.0], clamp);
  return (
    <div style={{ position: 'absolute', top: 560, left: 70, right: 70, height: 700, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
      <div style={{ position: 'absolute', inset: -3, borderRadius: 40, background: `linear-gradient(135deg, ${color}, transparent 45%, ${color}88)`, boxShadow: `0 0 50px ${color}55` }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 38, overflow: 'hidden', background: '#111' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos || 'center', transform: `scale(${zoom})` }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)' }} />
      </div>
      {label ? (
        <div style={{ position: 'absolute', left: 30, bottom: 28, padding: '12px 24px', borderRadius: 40, background: 'rgba(6,10,19,0.78)', border: `2px solid ${color}`, color: WHITE, fontFamily: 'Inter', fontWeight: 800, fontSize: 32, letterSpacing: 1, boxShadow: `0 0 20px ${color}66` }}>{label}</div>
      ) : null}
    </div>
  );
};

const BigNumber: React.FC<{ value: number; prefix?: string; suffix?: string; color: string; label?: string; decimals?: number }> = ({ value, prefix = '', suffix = '', color, label, decimals = 0 }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [4, 34], [0, value], { ...clamp, easing: Easing.out(Easing.cubic) });
  const txt = prefix + v.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  return (
    <div style={{ textAlign: 'center' }}>
      <Shine text={txt} color={color} size={txt.length > 7 ? 210 : 300} />
      {label ? <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 48, color: WHITE, marginTop: 8, opacity: interpolate(f, [16, 30], [0, 1], clamp) }}>{label}</div> : null}
    </div>
  );
};

// ------------------------------------------------------------------ cenas
const Mid: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 560 }) => (
  <div style={{ position: 'absolute', top, left: 60, right: 60, height: 740, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);

const SceneBody: React.FC<{ s: Scene; p: ShortProps }> = ({ s, p }) => {
  const f = useCurrentFrame();
  const col = s.hot ? p.hot : p.accent;
  const chips = (s.chips || []) as { text: string; at: number; solid?: boolean; hot?: boolean }[];
  const chipRow = chips.length ? (
    <div style={{ position: 'absolute', top: s.chipTop || (s.type === 'photo' ? 1270 : 1150), left: 40, right: 40, textAlign: 'center' }}>
      {chips.map((c, i) => f >= c.at ? <Chip key={i} text={c.text} color={c.hot ? p.hot : p.accent} delay={c.at} solid={c.solid} /> : null)}
    </div>
  ) : null;
  switch (s.type) {
    case 'photo':
      return <><TopText small={s.small} big={s.big} color={col} /><Photo src={s.src} label={s.label} color={col} pos={s.pos} />{chipRow}</>;
    case 'icon':
      return <><TopText small={s.small} big={s.big} color={col} /><Mid top={540}><Icon name={s.icon} color={col} size={s.size || 440} rot={s.rot || 0} /></Mid>{chipRow}</>;
    case 'number':
      return <><TopText small={s.small} big={s.big} color={col} /><Mid top={s.numTop || 520}><BigNumber value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} color={col} label={s.label} /></Mid>{chipRow}</>;
    case 'list': {
      const items = s.items as { text: string; at: number; icon?: string; hot?: boolean }[];
      return (
        <><TopText small={s.small} big={s.big} color={col} />
          <div style={{ position: 'absolute', top: 680, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 30 }}>
            {items.map((it, i) => {
              if (f < it.at) return null;
              const k = spring({ frame: f - it.at, fps: 30, config: { damping: 14 } });
              const c = it.hot ? p.hot : p.accent;
              return (
                <div key={i} style={{ opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
                  <GlassCard color={c} style={{ padding: '30px 36px', display: 'flex', alignItems: 'center', gap: 30 }}>
                    <div style={{ width: 84, height: 84, flex: '0 0 84px', borderRadius: 42, border: `3px solid ${c}`, boxShadow: `0 0 24px ${c}AA, inset 0 0 18px ${c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 46, color: c, textShadow: glow(c, 0.6) }}>{it.icon || '✓'}</div>
                    <div style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 46, color: WHITE, lineHeight: 1.2 }}>{it.text}</div>
                  </GlassCard>
                </div>
              );
            })}
          </div></>
      );
    }
    case 'compare': {
      const k1 = useSpring(2), k2 = useSpring(s.at2 || 20);
      const strike = interpolate(f, [(s.at2 || 20) - 6, (s.at2 || 20) + 4], [0, 100], clamp);
      return (
        <><TopText small={s.small} big={s.big} color={col} />
          <div style={{ position: 'absolute', top: 560, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            <GlassCard color="#8892A6" style={{ width: 760, padding: '34px 0', textAlign: 'center', opacity: k1 * (1 - 0.45 * (strike / 100)), position: 'relative' }}>
              <div style={{ fontFamily: 'Anton', fontSize: 110, color: MUTE }}>{s.from_}</div>
              <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 38, color: MUTE }}>{s.fromLabel}</div>
              <div style={{ position: 'absolute', left: 60, top: '50%', height: 8, width: `${strike * 0.85}%`, background: p.hot, borderRadius: 4, boxShadow: `0 0 16px ${p.hot}` }} />
            </GlassCard>
            <div style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 70, color: col, opacity: k2, textShadow: glow(col, 0.6) }}>↓</div>
            <GlassCard color={col} style={{ width: 760, padding: '34px 0', textAlign: 'center', opacity: k2, transform: `scale(${0.9 + 0.1 * k2})`, boxShadow: `0 0 60px ${col}55` }}>
              <div style={{ fontFamily: 'Anton', fontSize: 130, color: col, textShadow: glow(col) }}>{s.to}</div>
              <div style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: WHITE }}>{s.toLabel}</div>
            </GlassCard>
          </div></>
      );
    }
    case 'card': {
      const k = useSpring(4);
      return (
        <><TopText small={s.small} big={s.big} color={col} />
          <div style={{ position: 'absolute', top: 720, left: 90, right: 90, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
            <GlassCard color={col} style={{ padding: '50px 50px' }}>
              {(s.lines as { text: string; at: number; big?: boolean }[]).map((l, i) => (
                <div key={i} style={{ fontFamily: l.big ? 'Anton' : 'Inter', fontWeight: l.big ? 400 : 600, fontSize: l.big ? 84 : 44, color: l.big ? col : WHITE, textShadow: l.big ? glow(col, 0.7) : 'none', lineHeight: 1.25, marginTop: i ? 18 : 0, opacity: interpolate(f, [l.at, l.at + 10], [0, 1], clamp), transform: `translateX(${interpolate(f, [l.at, l.at + 12], [-30, 0], clamp)}px)` }}>{l.text}</div>
              ))}
            </GlassCard>
          </div></>
      );
    }
    case 'quote': {
      const k = useSpring(4);
      return (
        <><TopText small={s.small} big={s.big} color={col} />
          <div style={{ position: 'absolute', top: 740, left: 90, right: 90, opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}>
            <GlassCard color={col} style={{ padding: '70px 56px 50px' }}>
              <div style={{ position: 'absolute', top: -70, left: 40, fontFamily: 'Anton', fontSize: 220, color: col, textShadow: glow(col) }}>“</div>
              <div style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 56, color: WHITE, lineHeight: 1.3 }}>{s.text}</div>
              <div style={{ marginTop: 30, fontFamily: 'Inter', fontWeight: 800, fontSize: 38, color: col, letterSpacing: 2 }}>{s.by}</div>
            </GlassCard>
          </div></>
      );
    }
    default:
      return null;
  }
};

// abertura: o próprio título-gancho, aceso palavra por palavra
const Hook: React.FC<{ s: Scene; p: ShortProps }> = ({ s, p }) => {
  const f = useCurrentFrame();
  const lines = s.lines as string[];
  const words = p.title;
  let wi = 0;
  const col = s.hot ? p.hot : p.accent;
  const zoom = interpolate(f, [0, s.dur], [1.15, 1.03], clamp);
  return (
    <>
      {s.src ? (
        <AbsoluteFill style={{ opacity: 0.38 }}>
          <Img src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: s.cover ? 'blur(3px) brightness(0.55)' : 'blur(14px) saturate(0.8)' }} />
        </AbsoluteFill>
      ) : null}
      {s.icon ? <div style={{ position: 'absolute', top: 1130, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 0.9 }}><Icon name={s.icon} color={col} size={300} /></div> : null}
      <div style={{ position: 'absolute', top: 500, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 40, border: `2px solid ${col}`, color: col, fontFamily: 'Inter', fontWeight: 800, fontSize: 34, letterSpacing: 4, boxShadow: `0 0 24px ${col}66`, textShadow: glow(col, 0.4) }}>{s.tag}</div>
        {lines.map((ln, li) => (
          <div key={li} style={{ marginTop: li ? 0 : 34 }}>
            {ln.split(' ').map((w, k) => {
              const N = lines.join(' ').split(' ').length; const M = words.length;
              const j = M ? Math.round(N > 1 ? (wi * (M - 1)) / (N - 1) : 0) : -1;
              const t = j >= 0 && words[j] ? words[j].t0 : li * 12 + k * 5; wi++;
              const on = interpolate(f, [t - 2, t + 4], [0, 1], clamp);
              const sp = spring({ frame: f - t + 2, fps: 30, config: { damping: 12 } });
              return (
                <span key={k} style={{ display: 'inline-block', margin: '0 14px', fontFamily: 'Anton', fontSize: s.size || 150, lineHeight: 1.08, textTransform: 'uppercase', color: on > 0.5 ? col : 'rgba(245,243,238,0.28)', textShadow: on > 0.5 ? (s.cover ? `0 0 6px ${col}AA, 0 6px 18px rgba(0,0,0,0.9)` : glow(col, 0.9)) : 'none', WebkitTextStroke: s.cover ? '3px rgba(0,0,0,0.85)' : undefined, transform: `translateY(${(1 - sp) * 18}px) scale(${0.94 + 0.06 * sp + 0.04 * Math.max(0, 1 - Math.abs(f - t - 3) / 6)})` }}>{w}</span>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

const Poll: React.FC<{ s: Scene; p: ShortProps }> = ({ s, p }) => {
  const f = useCurrentFrame();
  const k = useSpring(2);
  const tap = s.tap || 36;
  const pressed = f > tap;
  const opts = s.options as string[];
  return (
    <>
      <div style={{ position: 'absolute', top: 430, left: 90, right: 90, opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
        <GlassCard color={p.accent} style={{ padding: '60px 50px', textAlign: 'center', background: 'rgba(245,243,238,0.95)' }}>
          <div style={{ fontFamily: 'Anton', fontSize: 92, color: '#0B0F18', lineHeight: 1.1, textTransform: 'uppercase' }}>{s.question}</div>
        </GlassCard>
      </div>
      <div style={{ position: 'absolute', top: 860, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40 }}>
        {opts.map((o, i) => {
          const kk = spring({ frame: f - 10 - i * 5, fps: 30, config: { damping: 12 } });
          const c = i === 0 ? p.accent : p.hot;
          const on = i === 0 && pressed;
          return (
            <div key={o} style={{ width: 330, padding: '34px 0', textAlign: 'center', borderRadius: 30, border: `3px solid ${c}`, background: on ? c : `${c}1F`, color: on ? '#0B0F18' : WHITE, fontFamily: 'Anton', fontSize: 80, boxShadow: `0 0 ${on ? 60 : 26}px ${c}AA`, transform: `scale(${(0.8 + 0.2 * kk) * (on ? 1 + 0.06 * Math.max(0, 1 - (f - tap) / 8) : 1)})`, opacity: kk }}>{o}</div>
          );
        })}
      </div>
      {f > tap - 14 && f < tap + 14 ? (
        <div style={{ position: 'absolute', left: 300 + 40, top: 960, width: 70, height: 70, borderRadius: 35, background: 'rgba(255,255,255,0.9)', transform: `scale(${interpolate(f, [tap - 14, tap, tap + 14], [0.6, 1, 0.7], clamp)})`, opacity: interpolate(f, [tap - 14, tap - 8, tap + 8, tap + 14], [0, 1, 1, 0], clamp), boxShadow: '0 0 30px #fff' }} />
      ) : null}
      <div style={{ position: 'absolute', top: 1110, left: 80, right: 80, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: WHITE, opacity: interpolate(f, [20, 32], [0, 1], clamp), letterSpacing: 0.5 }}>{s.post}</div>
    </>
  );
};

const Follow: React.FC<{ s: Scene; p: ShortProps }> = ({ s, p }) => {
  const f = useCurrentFrame();
  const k = useSpring(0, 11);
  const tap = 30;
  const on = f > tap;
  const bk = spring({ frame: f - 12, fps: 30, config: { damping: 12 } });
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 18) % 54) / 54;
        return <div key={i} style={{ position: 'absolute', left: 540 - (300 + t * 260), top: 720 - (300 + t * 260), width: 2 * (300 + t * 260), height: 2 * (300 + t * 260), borderRadius: '50%', border: `4px solid ${p.accent}`, opacity: (1 - t) * 0.7 * k, boxShadow: `0 0 30px ${p.accent}` }} />;
      })}
      <div style={{ position: 'absolute', left: 540 - 270, top: 720 - 270, width: 540, height: 540, borderRadius: '50%', overflow: 'hidden', transform: `scale(${(0.7 + 0.3 * k) * (1 + 0.02 * Math.sin(f / 6))})`, boxShadow: `0 0 80px ${p.accent}AA` }}>
        <Img src={staticFile('af/logo.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center' }}><Shine text="ALÉM DO FATO" color={WHITE} size={110} delay={4} /></div>
      <div style={{ position: 'absolute', top: 1230, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ padding: '28px 80px', borderRadius: 60, background: on ? 'rgba(120,128,145,0.9)' : p.hot, color: WHITE, fontFamily: 'Inter', fontWeight: 800, fontSize: 60, letterSpacing: 2, transform: `scale(${bk * (on ? 1 + 0.08 * Math.max(0, 1 - (f - tap) / 8) : 1)})`, boxShadow: on ? 'none' : `0 0 40px ${p.hot}AA` }}>{on ? 'SEGUINDO ✓' : 'SEGUIR'}</div>
      </div>
      {f > tap - 12 && f < tap + 12 ? (
        <div style={{ position: 'absolute', left: 640, top: 1290, width: 76, height: 76, borderRadius: 38, background: 'rgba(255,255,255,0.92)', boxShadow: '0 0 30px #fff', opacity: interpolate(f, [tap - 12, tap - 6, tap + 6, tap + 12], [0, 1, 1, 0], clamp) }} />
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------ legenda karaokê
const Captions: React.FC<{ caps: Cap[]; color: string; hide: (f: number) => boolean }> = ({ caps, color, hide }) => {
  const f = useCurrentFrame();
  if (hide(f)) return null;
  const c = caps.find((x) => f >= x.t0 && f < x.t1);
  if (!c) return null;
  const k = interpolate(f, [c.t0, c.t0 + 5], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 1380, left: 50, right: 50, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
      <div style={{ textAlign: 'center', maxWidth: 960, padding: '14px 26px', borderRadius: 26, background: 'rgba(4,7,14,0.55)' }}>
        {c.words.map((w, i) => {
          const on = f >= w.t0;
          const cur = f >= w.t0 && f < w.t1 + 3;
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 13px', fontFamily: 'Inter', fontWeight: 800, fontSize: 56, lineHeight: 1.25, color: cur ? color : on ? WHITE : 'rgba(245,243,238,0.5)', textShadow: cur ? glow(color, 0.55) : '0 2px 8px rgba(0,0,0,0.8)', transform: `scale(${cur ? 1.04 : 1})` }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

const Watermark: React.FC = () => (
  <div style={{ position: 'absolute', top: 1600, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 24px 10px 12px', borderRadius: 40, background: 'rgba(6,10,19,0.55)', border: '1px solid rgba(255,255,255,0.12)' }}>
      <Img src={staticFile('af/logo.png')} style={{ width: 46, height: 46, borderRadius: 23 }} />
      <span style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 26, color: 'rgba(245,243,238,0.85)', letterSpacing: 3 }}>ALÉM DO FATO</span>
    </div>
  </div>
);

// transição: brilho diagonal + desfoque
const SceneWrap: React.FC<{ s: Scene; p: ShortProps; children: React.ReactNode }> = ({ s, p, children }) => {
  const f = useCurrentFrame();
  const inK = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outK = interpolate(f, [s.dur - 7, s.dur], [1, 0], clamp);
  const k = Math.min(inK, outK);
  const sweep = interpolate(f, [0, 12], [-30, 130], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: k, filter: `blur(${(1 - k) * 12}px)`, transform: `scale(${1.03 - 0.03 * inK})` }}>{children}</AbsoluteFill>
      {f < 12 && s.type !== 'hook' ? (
        <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${sweep - 12}%, ${p.accent}55 ${sweep - 3}%, rgba(255,255,255,0.55) ${sweep}%, ${p.accent}55 ${sweep + 3}%, transparent ${sweep + 12}%)`, mixBlendMode: 'screen' }} />
      ) : null}
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = (p) => {
  const hookEnd = p.scenes[0]?.type === 'hook' ? p.scenes[0].from + p.scenes[0].dur : 0;
  const noCap = p.scenes.filter((s) => s.type === 'poll' || s.type === 'follow' || s.type === 'hook');
  return (
    <AbsoluteFill style={{ background: BG }}>
      <style>{FONT}</style>
      <Background accent={p.accent} hot={p.hot} />
      {p.scenes.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          <SceneWrap s={s} p={p}>
            {s.type === 'hook' ? <Hook s={s} p={p} /> : s.type === 'poll' ? <Poll s={s} p={p} /> : s.type === 'follow' ? <Follow s={s} p={p} /> : <SceneBody s={s} p={p} />}
          </SceneWrap>
        </Sequence>
      ))}
      <Captions caps={p.caps} color={p.accent} hide={(f) => f < hookEnd || noCap.some((s) => f >= s.from && f < s.from + s.dur)} />
      <Watermark />
      <Audio src={staticFile(p.audio)} />
    </AbsoluteFill>
  );
};
