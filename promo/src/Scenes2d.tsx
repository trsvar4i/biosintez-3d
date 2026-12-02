import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { DNAHelix } from './helix';
import { FX, Lights } from './parts';
import { AAC, BASEC, C, ease, lerp, prog, rnd } from './theme';
import { Backdrop, Headline, MONO, SANS, Tag } from './ui';

const rr = rnd(11);
const HERO_SEQ = Array.from({ length: 34 }, () => 'АТГЦ'[Math.floor(rr() * 4)]);

/* крупная спираль: фон для вступления и финала */
const HeroHelix: React.FC<{ x?: number; y?: number; scale?: number; speed?: number; tilt?: number }> = ({ x = 3, y = 0, scale = 1, speed = 0.02, tilt = -0.32 }) => {
  const f = useCurrentFrame(); const reveal = prog(f, 0, 70);
  return (
    <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 0, 19], fov: 32 }} gl={{ antialias: false }}>
      <Lights />
      <group position={[x, y, 0]} rotation={[0.1, 0, tilt]} scale={scale}>
        <DNAHelix seq={HERO_SEQ} spin={f * speed} rise={0.5} R={1.15} reveal={reveal} />
      </group>
      <FX strength={2.0} threshold={0.32} radius={0.95} />
    </ThreeCanvas>
  );
};

export const Hook: React.FC = () => (
  <AbsoluteFill>
    <Backdrop glow={[0.68, 0.5]} strength={0.12} />
    <HeroHelix x={7.6} y={-0.4} scale={0.78} />
    <Headline kicker="Интерактивная 3D-модель" title={'Как ген\nстановится белком'} start={10} x={120} y={300} width={900} size={96}
      sub="Всё живое записано четырьмя буквами. Посмотри, как клетка их читает." />
  </AbsoluteFill>
);

/* ---- «Суть»: три шага схемой ---- */
const Strand: React.FC<{ t: number }> = ({ t }) => {
  const pts = (ph: number) => Array.from({ length: 41 }, (_, i) => `${i === 0 ? 'M' : 'L'}${(i * 7).toFixed(1)},${(50 + 28 * Math.sin(i * 0.5 + ph)).toFixed(1)}`).join(' ');
  return (
    <svg width="280" height="100" viewBox="0 0 280 100" style={{ overflow: 'visible' }}>
      {Array.from({ length: 14 }, (_, i) => { const x = i * 20 + 4, a = 50 + 28 * Math.sin(x / 14), b = 50 + 28 * Math.sin(x / 14 + Math.PI); const L = 'АТГЦ'[i % 4]; const o = Math.max(0, Math.min(1, t * 16 - i * 0.7));
        return <g key={i} opacity={o}><line x1={x} y1={a} x2={x} y2={(a + b) / 2} stroke={BASEC[L]} strokeWidth="5" strokeLinecap="round" /><line x1={x} y1={b} x2={x} y2={(a + b) / 2} stroke={BASEC['АТГЦ'[(i + 1) % 4] === 'А' ? 'Т' : 'А']} strokeWidth="5" strokeLinecap="round" /></g>; })}
      <path d={pts(0)} fill="none" stroke="#a4acb3" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
      <path d={pts(Math.PI)} fill="none" stroke="#cfd8dd" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
    </svg>
  );
};
const RnaIcon: React.FC<{ t: number }> = ({ t }) => (
  <svg width="280" height="100" viewBox="0 0 280 100" style={{ overflow: 'visible' }}>
    <path d={Array.from({ length: 29 }, (_, i) => `${i === 0 ? 'M' : 'L'}${i * 10},${(50 + 14 * Math.sin(i * 0.6)).toFixed(1)}`).join(' ')} fill="none" stroke="#dfe7f2" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
    {Array.from({ length: 14 }, (_, i) => { const x = i * 20 + 4; const L = 'АУГЦ'[(i * 3 + 1) % 4]; const o = Math.max(0, Math.min(1, t * 16 - i * 0.7));
      return <rect key={i} x={x - 8} y={50 + 14 * Math.sin(x / 16.7) - 36} width="16" height="16" rx="3" fill={BASEC[L]} opacity={o} />; })}
  </svg>
);
const ProteinIcon: React.FC<{ t: number }> = ({ t }) => {
  const cols = [AAC.np, AAC.np, AAC.pol, AAC.pos, AAC.np, AAC.neg, AAC.np, AAC.pol];
  return (
    <svg width="280" height="100" viewBox="0 0 280 100" style={{ overflow: 'visible' }}>
      {cols.map((c, i) => { const x = 20 + i * 34, y = 50 + 26 * Math.sin(i * 1.1); const o = Math.max(0, Math.min(1, t * 9 - i));
        return <g key={i} opacity={o}>{i > 0 && <line x1={20 + (i - 1) * 34} y1={50 + 26 * Math.sin((i - 1) * 1.1)} x2={x} y2={y} stroke="#e2dccb" strokeWidth="4" />}<circle cx={x} cy={y} r="14" fill={c} /></g>; })}
    </svg>
  );
};

export const Essence: React.FC = () => {
  const f = useCurrentFrame();
  const cards = [
    { k: 'ДНК', s: 'ген в ядре: рецепт', Icon: Strand, at: 36 },
    { k: 'иРНК', s: 'копия рецепта', Icon: RnaIcon, at: 92 },
    { k: 'Белок', s: 'цепь аминокислот', Icon: ProteinIcon, at: 148 }
  ];
  const arrows = [{ l: 'Транскрипция', w: 'в ядре', at: 70 }, { l: 'Трансляция', w: 'на рибосоме', at: 126 }];
  return (
    <AbsoluteFill>
      <Backdrop glow={[0.5, 0.65]} strength={0.08} />
      <Headline kicker="Суть процесса" title="Один рецепт, три шага" start={4} x={120} y={170} width={1500} size={78} />
      <div style={{ position: 'absolute', left: 120, right: 120, top: 440, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {cards.map((c, i) => {
          const t = prog(f, c.at, 18), d = prog(f, c.at + 8, 40, (v) => v);
          return (
            <React.Fragment key={c.k}>
              <div style={{ width: 430, background: C.panel, border: `1px solid ${C.line2}`, borderRadius: 8, padding: '34px 34px 32px', opacity: t, transform: `translateY(${lerp(30, 0, t)}px)` }}>
                <div style={{ height: 110, display: 'flex', alignItems: 'center' }}><c.Icon t={d} /></div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 60, color: C.text, marginTop: 20, letterSpacing: -1 }}>{c.k}</div>
                <div style={{ fontFamily: SANS, fontSize: 28, color: C.muted, marginTop: 6 }}>{c.s}</div>
              </div>
              {i < 2 && (() => { const a = arrows[i], ta = prog(f, a.at, 18);
                return <div style={{ width: 170, textAlign: 'center', opacity: ta }}>
                  <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: 1.5, color: C.accent, textTransform: 'uppercase', marginBottom: 6 }}>{a.l}</div>
                  <svg width="170" height="30" viewBox="0 0 170 30"><line x1="6" y1="15" x2={6 + 140 * ta} y2="15" stroke={C.accent} strokeWidth="3" /><path d="M146,5 L162,15 L146,25" fill="none" stroke={C.accent} strokeWidth="3" opacity={ta > 0.95 ? 1 : 0} /></svg>
                  <div style={{ fontFamily: SANS, fontSize: 22, color: C.muted, marginTop: 4 }}>{a.w}</div>
                </div>; })()}
            </React.Fragment>
          );
        })}
      </div>
      <Tag start={210} x={120} y={900} color={C.accent}>Буквы кода строго подходят друг к другу по парам. На этом всё и держится.</Tag>
    </AbsoluteFill>
  );
};

/* ---- Продукт: чёткая копия интерфейса модели ---- */
const PairChips: React.FC<{ top: string; bot: string; ok: boolean }> = ({ top, bot, ok }) => (
  <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
    {[...top].map((c, i) => (
      <div key={i} style={{ width: 64, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 30, border: `1px solid ${ok ? C.line2 : C.bad}`, borderRadius: 6, background: C.panel2 }}>
        <div style={{ color: BASEC[c], padding: '6px 0' }}>{c}</div>
        <div style={{ color: ok ? C.muted : C.bad, lineHeight: 1 }}>{ok ? '│' : '×'}</div>
        <div style={{ color: BASEC[bot[i]], padding: '6px 0' }}>{bot[i]}</div>
      </div>
    ))}
  </div>
);
export const Product: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = prog(f, 20, 24), tap = prog(f, 150, 10, (v) => v), rel = prog(f, 160, 20), t2 = prog(f, 185, 22);
  const press = Math.sin(Math.PI * Math.min(1, tap)) * 0.06;
  return (
    <AbsoluteFill>
      <Backdrop glow={[0.7, 0.5]} strength={0.08} />
      <Headline kicker="Не смотри, а управляй" title={'Касайся.\nВыбирай.\nПонимай.'} start={6} x={120} y={210} width={700} size={84} />
      <div style={{ position: 'absolute', left: 900, top: 150, width: 900, background: C.panel, border: `1px solid ${C.line2}`, borderRadius: 8, padding: '30px 36px', opacity: t1, transform: `translateY(${lerp(30, 0, t1)}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 16, height: 16, borderRadius: 3, background: '#8f877e' }} />
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.text }}>тРНК</span>
        </div>
        <div style={{ fontFamily: SANS, fontSize: 29, lineHeight: 1.45, color: C.text2, marginTop: 14 }}>Каждая тРНК несёт одну аминокислоту, а внизу у неё антикодон из трёх букв. Он должен подойти к кодону иРНК.</div>
        <div style={{ position: 'relative', display: 'inline-block', marginTop: 24 }}>
          <div style={{ background: C.accent, color: '#0b1209', fontFamily: SANS, fontWeight: 600, fontSize: 30, padding: '14px 34px', borderRadius: 7, transform: `scale(${1 - press})` }}>Выбрать</div>
          {tap > 0 && rel < 1 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 40 + rel * 240, height: 40 + rel * 240, marginLeft: -(20 + rel * 120), marginTop: -(20 + rel * 120), borderRadius: '50%', border: `3px solid ${C.accent}`, opacity: 1 - rel }} />}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 500, width: 900, background: C.panel, border: `1px solid ${C.line2}`, borderLeft: `5px solid ${C.bad}`, borderRadius: 8, padding: '28px 36px', opacity: t2, transform: `translateX(${Math.sin(t2 * 22) * (1 - t2) * 14}px) translateY(${lerp(30, 0, t2)}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 20, letterSpacing: 2, textTransform: 'uppercase', color: '#1a0d0a', background: C.bad, padding: '4px 12px', borderRadius: 4 }}>ошибка</span>
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.text }}>Антикодон не подходит</span>
        </div>
        <div style={{ fontFamily: SANS, fontSize: 28, lineHeight: 1.45, color: C.text2, marginTop: 12 }}>Антикодон ЦЦГ не комплементарен кодону АУГ, и тРНК отскакивает обратно. Помни правило: А – У, Г – Ц.</div>
        <PairChips top="АУГ" bot="ЦЦГ" ok={false} />
      </div>
      <Tag start={235} x={900} y={900} color={C.copper} w={900}>Процесс идёт по шагам, есть обучающий тур и озвучка</Tag>
    </AbsoluteFill>
  );
};

export const Cta: React.FC = () => {
  const f = useCurrentFrame(); const t = prog(f, 40, 24), pulse = 0.5 + 0.5 * Math.sin(f * 0.18);
  return (
    <AbsoluteFill>
      <Backdrop glow={[0.7, 0.5]} strength={0.14} />
      <HeroHelix x={6.8} y={-0.6} scale={0.8} speed={0.025} />
      <Headline kicker="Попробуй сам" title={'Запусти\nмодель'} start={4} x={120} y={260} width={900} size={110} />
      <div style={{ position: 'absolute', left: 120, top: 700, opacity: t, transform: `translateY(${lerp(20, 0, t)}px)` }}>
        <div style={{ display: 'inline-block', background: C.accent, color: '#0b1209', fontFamily: SANS, fontWeight: 600, fontSize: 40, padding: '22px 42px', borderRadius: 8, boxShadow: `0 0 ${30 + 30 * pulse}px rgba(141,181,128,${0.25 + 0.2 * pulse})` }}>Запустить</div>
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 32, color: C.text2, marginTop: 28 }}>trsvar4i.github.io/biosintez-3d</div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: C.muted, marginTop: 14 }}>Электронная доска, ноутбук, планшет, телефон</div>
      </div>
    </AbsoluteFill>
  );
};
