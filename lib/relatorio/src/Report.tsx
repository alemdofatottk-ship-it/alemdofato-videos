import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
const COLORS: Record<string, string> = {intro: '#5ad1ff', alert: '#ff4d4d', numbers: '#5ad1ff', video: '#ffb347', recs: '#7dff9b', topics: '#5ad1ff', star: '#ffd84d', agenda: '#c58bff', outro: '#5ad1ff'};
const Scene: React.FC<{s: any}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = COLORS[s.type] || '#5ad1ff';
  const tIn = spring({frame: f, fps, config: {damping: 14}});
  const pulse = 0.6 + 0.4 * Math.sin(f / 12);
  const big = s.type === 'intro' || s.type === 'outro';
  const per = Math.max(10, Math.floor((s.frames - 30) / Math.max(1, s.lines.length + 1)));
  return (
    <AbsoluteFill style={{background: '#05070d', fontFamily: 'DejaVu Sans, Arial, sans-serif', color: 'white'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${c}${Math.round(40 * pulse).toString(16).padStart(2, '0')} 0%, transparent 60%)`}} />
      <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontSize: 34, letterSpacing: 8, color: '#8a93a6'}}>ALÉM DO FATO · 04/12</div>
      <div style={{position: 'absolute', top: big ? 700 : 260, left: 70, right: 70, textAlign: 'center', fontSize: big ? 110 : 88, fontWeight: 900, lineHeight: 1.05,
        color: c, textShadow: `0 0 30px ${c}, 0 0 60px ${c}88`, transform: `scale(${0.7 + 0.3 * tIn})`, opacity: tIn}}>{s.title}</div>
      <div style={{position: 'absolute', top: big ? 980 : 560, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 34, alignItems: big ? 'center' : 'stretch'}}>
        {s.lines.map((l: string, i: number) => {
          const st = 12 + i * per;
          const o = interpolate(f, [st, st + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const x = interpolate(f, [st, st + 10], [60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <div key={i} style={{opacity: o, transform: `translateX(${x}px)`, fontSize: big ? 64 : 54, fontWeight: 700, lineHeight: 1.2,
            padding: big ? 0 : '26px 34px', borderLeft: big ? 'none' : `8px solid ${c}`, background: big ? 'none' : 'rgba(255,255,255,0.06)', borderRadius: 16,
            textAlign: big ? 'center' : 'left'}}>{l}</div>;
        })}
      </div>
      <Audio src={staticFile(s.audio)} />
    </AbsoluteFill>
  );
};
export const Report: React.FC<{data: any}> = ({data}) => {
  let from = 0;
  return <AbsoluteFill>{data.scenes.map((s: any, i: number) => { const el = <Sequence key={i} from={from} durationInFrames={s.frames}><Scene s={s} /></Sequence>; from += s.frames; return el; })}</AbsoluteFill>;
};
