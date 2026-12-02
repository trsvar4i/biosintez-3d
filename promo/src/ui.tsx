import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { C, decrypt, ease, prog, lerp } from './theme';

export const SANS = "'Golos Text', 'Segoe UI', Arial, sans-serif";
export const MONO = "'IBM Plex Mono', Consolas, monospace";

/* плавное появление и исчезновение сцены */
export const SceneFade: React.FC<{ dur: number; inF?: number; outF?: number; children: React.ReactNode }> = ({ dur, inF = 10, outF = 10, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(prog(f, 0, inF, (t) => t), 1 - prog(f, dur - outF, outF, (t) => t));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/* фон: ровный тёмный цвет и очень мягкое пятно света, без градиентных «переливов» */
export const Backdrop: React.FC<{ glow?: [number, number]; strength?: number }> = ({ glow = [0.62, 0.5], strength = 0.1 }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(60% 70% at ${glow[0] * 100}% ${glow[1] * 100}%, rgba(141,181,128,${strength}), rgba(141,181,128,0) 70%)` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(120% 120% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />
  </AbsoluteFill>
);

/* постоянная рамка: подпись сверху и линия прогресса снизу */
export const Hud: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 72, top: 52, display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontWeight: 500, fontSize: 20, letterSpacing: 2.5, color: C.muted, textTransform: 'uppercase' }}>
        <span style={{ width: 10, height: 10, borderRadius: 2, background: C.accent }} />Биосинтез белка
      </div>
      <div style={{ position: 'absolute', right: 72, top: 52, fontFamily: MONO, fontWeight: 500, fontSize: 20, letterSpacing: 2.5, color: C.muted }}>
        {String(Math.floor(f / 30)).padStart(2, '0')} / {String(Math.floor(total / 30)).padStart(2, '0')} с
      </div>
      <div style={{ position: 'absolute', left: 72, right: 72, bottom: 48, height: 2, background: C.line }}>
        <div style={{ width: `${(f / total) * 100}%`, height: '100%', background: C.accent }} />
      </div>
    </AbsoluteFill>
  );
};

/* текстовый блок: метка, заголовок с «расшифровкой», подзаголовок */
export const Headline: React.FC<{ kicker?: string; title: string; sub?: string; start?: number; x?: number; y?: number; width?: number; size?: number; align?: 'left' | 'center' }> = ({ kicker, title, sub, start = 0, x = 120, y = 200, width = 760, size = 78, align = 'left' }) => {
  const f = useCurrentFrame();
  const tk = prog(f, start, 14), tt = prog(f, start + 4, 34, (t) => t), ts = prog(f, start + 26, 22);
  const lines = title.split('\n');
  const total = title.replace(/\n/g, '').length; let used = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, textAlign: align }}>
      {kicker && (
        <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 24, letterSpacing: 3, textTransform: 'uppercase', color: C.accent, opacity: tk, transform: `translateY(${lerp(14, 0, tk)}px)`, marginBottom: 26 }}>{kicker}</div>
      )}
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.06, letterSpacing: -1.5, color: C.text }}>
        {lines.map((ln, i) => {
          const a = used / total, b = (used + ln.length) / total; used += ln.length;
          const t = Math.max(0, Math.min(1, (tt - a * 0.55) / (1 - 0.55 * (1 - (b - a)))));
          return <div key={i} style={{ opacity: prog(f, start + 4 + i * 4, 8, (v) => v) }}>{decrypt(ln, Math.min(1, t * 1.15), f)}</div>;
        })}
      </div>
      {sub && (
        <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 34, lineHeight: 1.4, color: C.text2, marginTop: 30, opacity: ts, transform: `translateY(${lerp(18, 0, ts)}px)` }}>{sub}</div>
      )}
    </div>
  );
};

/* подпись-плашка в стиле интерфейса модели */
export const Tag: React.FC<{ children: React.ReactNode; start: number; x: number; y: number; color?: string; w?: number }> = ({ children, start, x, y, color = C.accent, w }) => {
  const f = useCurrentFrame(); const t = prog(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: t, transform: `translateY(${lerp(16, 0, t)}px)`, background: 'rgba(20,23,26,0.92)', border: `1px solid ${C.line2}`, borderLeft: `4px solid ${color}`, borderRadius: 6, padding: '16px 24px', fontFamily: SANS, fontWeight: 500, fontSize: 28, color: C.text, lineHeight: 1.35 }}>
      {children}
    </div>
  );
};
export const useVC = useVideoConfig;
export { interpolate };
