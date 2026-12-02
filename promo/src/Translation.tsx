import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Bead, FX, Glow, Label, Link, Lights, Tile } from './parts';
import { RoundedBox } from './rounded';
import { AAC, BASEC, C, RNA_PAIR, easeIO, ease, prog, lerp, clamp01 } from './theme';
import { Backdrop, Headline, MONO, SANS, Tag } from './ui';

const CODONS = ['АУГ', 'ГЦУ', 'УУУ', 'ГГЦ', 'ААА', 'УГГ', 'УАА'];
const AA_NAME = ['Мет', 'Ала', 'Фен', 'Гли', 'Лиз', 'Три'];
const AA_COL = [AAC.np, AAC.np, AAC.np, AAC.np, AAC.pos, AAC.np];
const AX = 0.75, SP = 1.5, TS = 0.46, YM = -0.95, YA = -0.5;
export const TL_CL = 100, TL_I = 50;                     // длина такта и пауза в начале
const chainPos = (j: number) => new THREE.Vector3(-0.6 - 0.5 * j, 2.9 + 0.36 * j + 0.12 * Math.sin(j * 1.4), 0);
const arc = (a: THREE.Vector3, b: THREE.Vector3, t: number, h: number) => { const p = a.clone().lerp(b, t); p.y += Math.sin(Math.PI * t) * h; return p; };
const win = (f: number, a: number, b: number, fd = 12) => Math.min(prog(f, a, fd, (t) => t), 1 - prog(f, b - fd, fd, (t) => t));

export const Translation: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  let s = 0; for (let k = 0; k < 7; k++) s += prog(f, TL_I + TL_CL * k + 34, 24, easeIO);
  const rib = prog(f, 0, 40);
  const codonX = (j: number) => AX + (j - s) * SP;
  const relStart = TL_I + TL_CL * 6 + 76;
  const rel = prog(f, relStart, 60, easeIO);       // готовая цепь уходит
  const nodes: React.ReactNode[] = [];
  const done = (j: number) => prog(f, TL_I + TL_CL * j + 50, 26);

  CODONS.forEach((cd, j) => {
    const x0 = codonX(j), fadeL = clamp01((x0 + 3.3) / 1.2);
    [...cd].forEach((b, m) => nodes.push(<Tile key={`c${j}${m}`} p={[x0 + (m - 1) * TS, YM, 0]} letter={b} color={BASEC[b]} size={0.42} opacity={rib * fadeL} />));
  });
  nodes.push(<Link key="bb" a={new THREE.Vector3(Math.max(codonX(0) - 0.4, -3.1), YM - 0.34, 0)} b={new THREE.Vector3(codonX(6) + 1.2, YM - 0.34, 0)} r={0.055} color="#dfe7f2" opacity={rib * 0.8} />);

  for (let k = 0; k < 6; k++) {
    const t0 = TL_I + TL_CL * k, a = prog(f, t0, 28);
    if (a <= 0) continue;
    const x = codonX(k), ex = clamp01((s - (k + 1.55)) / 0.7);
    const spawn = new THREE.Vector3(AX + 6.5, 6.4, 0), home = new THREE.Vector3(x, 0, 0);
    const pos = a < 1 ? arc(spawn, home, ease(a), 1.2) : home.clone();
    pos.y += ex * 2.2; pos.x -= ex * 1.4;
    const op = clamp01(a * 1.6) * (1 - ex);
    const anti = [...CODONS[k]].map((b) => RNA_PAIR[b]);
    const tr = done(k);
    const top = new THREE.Vector3(pos.x, pos.y + 1.5, 0);
    const bead = tr <= 0 ? top : arc(top, chainPos(k), ease(tr), 0.5);
    const beadOp = tr > 0 ? 1 : op;
    nodes.push(
      <group key={`t${k}`}>
        <group position={pos} rotation={[0, 0, a < 1 ? (1 - a) * 0.6 : 0]}>
          {anti.map((b, m) => <Tile key={m} p={[(m - 1) * TS, YA, 0]} letter={b} color={BASEC[b]} size={0.42} opacity={op} />)}
          <Link a={new THREE.Vector3(0, -0.22, 0)} b={new THREE.Vector3(0, 1.2, 0)} r={0.08} color="#d9d2c6" opacity={op} emissive={0.4} />
          <Bead p={[-0.36, 0.5, 0]} r={0.17} color="#d9d2c6" opacity={op} emissive={0.4} />
          <Bead p={[0.36, 0.5, 0]} r={0.17} color="#d9d2c6" opacity={op} emissive={0.4} />
          <Link a={new THREE.Vector3(-0.36, 0.5, 0)} b={new THREE.Vector3(0.36, 0.5, 0)} r={0.07} color="#d9d2c6" opacity={op} emissive={0.4} />
        </group>
        {beadOp > 0.01 && (<group><Bead p={bead} r={0.3} color={AA_COL[k]} opacity={beadOp} emissive={0.7} /><Glow p={bead} size={1.4} color={AA_COL[k]} opacity={0.3 * beadOp} /></group>)}
        {tr <= 0 && beadOp > 0.3 && <Label p={[bead.x, bead.y + 0.62, 0.3]} text={AA_NAME[k]} w={1.3} opacity={beadOp} bg={false} />}
      </group>
    );
  }

  const co = new THREE.Vector3(rel * 4.6, rel * 1.5, 0);
  for (let j = 0; j < 6; j++) {
    if (done(j) < 1) continue;
    const p = chainPos(j).add(co);
    if (j > 0) nodes.push(<Link key={`l${j}`} a={chainPos(j - 1).add(co)} b={p} r={0.09} color="#f0eadc" emissive={0.6} />);
    nodes.push(<React.Fragment key={`a${j}`}><Bead p={p} r={0.3} color={AA_COL[j]} emissive={0.7 + rel * 0.4} /><Glow p={p} size={1.5 + rel * 1.4} color={AA_COL[j]} opacity={0.35 + rel * 0.25} /></React.Fragment>);
    nodes.push(<Label key={`n${j}`} p={[p.x, p.y + 0.62, 0.3]} text={AA_NAME[j]} w={1.3} bg={false} opacity={1 - rel * 0.5} />);
  }

  const rfT = TL_I + TL_CL * 6 + 8, rf = prog(f, rfT, 26);
  if (rf > 0) {
    const o = 1 - prog(f, relStart, 22, (t) => t);
    const pos = arc(new THREE.Vector3(AX + 5, 5.5, 0), new THREE.Vector3(codonX(6), 0.45, 0), ease(rf), 1.0);
    nodes.push(<group key="rf" position={pos}><RoundedBox size={[1.35, 0.9, 0.5]} color="#c8553d" opacity={o} emissive={0.5} /><Glow p={[0, 0, 0]} size={3} color="#c8553d" opacity={0.3 * o} /></group>);
    nodes.push(<Label key="rfl" p={[pos.x, pos.y + 0.95, 0.3]} text="Стоп-сигнал" w={2.2} opacity={o * clamp01(rf * 2)} />);
  }

  /* подписи-выноски */
  nodes.push(<Label key="l1" p={[3.9, 2.55, 0.5]} text="Рибосома" w={2.4} opacity={win(f, 24, 150)} />);
  nodes.push(<Label key="l2" p={[3.2, -2.55, 0.5]} text="иРНК: кодоны" w={2.7} opacity={win(f, 40, 190)} />);
  nodes.push(<Label key="l3" p={[-2.3, 1.2, 0.5]} text="тРНК + аминокислота" w={3.6} opacity={win(f, 70, 230)} />);
  nodes.push(<Label key="l4" p={[-3.3, 5.0, 0.5]} text="Цепь белка растёт" w={3.2} opacity={win(f, TL_I + TL_CL * 3, TL_I + TL_CL * 5 + 20)} />);

  const rot = [-0.1, Math.sin(f * 0.012 + 1) * 0.2, 0] as [number, number, number];
  return (
    <AbsoluteFill>
      <Backdrop glow={[0.62, 0.45]} strength={0.1} />
      <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 0, 19], fov: 32 }} gl={{ antialias: false }}>
        <Lights />
        <group position={[3.0, -1.5, 0]} rotation={rot} scale={1.1}>
          <group scale={[rib, rib, rib]}>
            <mesh position={[0, 1.15, 0]} scale={[2.9, 1.45, 1.25]}>
              <sphereGeometry args={[1, 48, 32]} />
              <meshStandardMaterial color="#a39b90" roughness={0.45} transparent depthWrite={false} opacity={0.26} emissive="#8f877e" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, -1.4, 0]} scale={[2.6, 0.8, 1.05]}>
              <sphereGeometry args={[1, 48, 32]} />
              <meshStandardMaterial color="#b6bcc3" roughness={0.45} transparent depthWrite={false} opacity={0.24} emissive="#a9b0b7" emissiveIntensity={0.3} />
            </mesh>
          </group>
          {nodes}
        </group>
        <FX strength={1.3} threshold={0.42} />
      </ThreeCanvas>
      <Headline kicker="Этап 2 · цитоплазма" title={'Трансляция:\nсобираем белок'} start={4} x={120} y={190} width={700} size={70} />
      <Tag start={TL_I + 30} x={120} y={600} color={C.accent} w={580}>Рибосома читает иРНК по три буквы: это кодон</Tag>
      <Tag start={TL_I + TL_CL + 30} x={120} y={735} color={C.copper} w={580}>тРНК с нужным антикодоном приносит аминокислоту</Tag>
      <Tag start={TL_I + TL_CL * 6 + 20} x={120} y={870} color={C.bad} w={580}>Стоп-кодон: синтез завершён, белок готов</Tag>
      <ProteinRow f={f} done={done} />
    </AbsoluteFill>
  );
};

/* строка «собираемый белок»: аминокислоты появляются по мере присоединения */
const ProteinRow: React.FC<{ f: number; done: (j: number) => number }> = ({ f, done }) => (
  <div style={{ position: 'absolute', right: 120, bottom: 96, display: 'flex', alignItems: 'center', gap: 10 }}>
    <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 20, letterSpacing: 2, textTransform: 'uppercase', color: C.muted, marginRight: 10, opacity: prog(f, TL_I + 40, 14) }}>Белок</span>
    {AA_NAME.map((n, j) => { const t = done(j); return (
      <React.Fragment key={n}>
        {j > 0 && <span style={{ color: C.muted, opacity: t, fontFamily: MONO }}>–</span>}
        <span style={{ opacity: t, transform: `translateY(${lerp(14, 0, t)}px)`, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: '#0c0e10', background: AA_COL[j], padding: '6px 16px', borderRadius: 6, boxShadow: `0 0 ${18 * t}px ${AA_COL[j]}66` }}>{n}</span>
      </React.Fragment>
    ); })}
  </div>
);
