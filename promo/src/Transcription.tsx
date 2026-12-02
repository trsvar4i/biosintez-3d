import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { DNAHelix, xOf } from './helix';
import { Bead, FX, Glow, Link, Lights, Tile } from './parts';
import { BASEC, C, TEMPLATE_TO_RNA, easeIO, ease, prog, lerp } from './theme';
import { Backdrop, Headline, Tag, MONO, SANS } from './ui';

const PROMO = [...'ГЦЦТАТ'], TEMPLATE = [...'ТАЦ' + 'ЦГА' + 'ААА' + 'ЦЦГ' + 'ТТТ' + 'АЦЦ' + 'АТТ'], TERM = [...'ГЦЦГЦТТ'];
export const TSEQ = [...PROMO, ...TEMPLATE, ...TERM];
const N = TSEQ.length, RISE = 0.46, G0 = 6, GLEN = TEMPLATE.length;

export const Transcription: React.FC<{ dur: number }> = ({ dur }) => {
  const raw = useCurrentFrame(), k = dur / 480, f = raw / k;   // время растянуто под озвучку
  const reveal = prog(f, 0, 55);
  const drop = prog(f, 50, 50);                         // полимераза садится
  const openA = prog(f, 78, 36) * (1 - prog(f, 392, 40));
  const move = prog(f, 112, 280, easeIO);               // движение по гену
  const pc = lerp(G0 - 0.5, G0 + GLEN - 0.5, move);     // индекс центра пузыря
  const leave = prog(f, 392, 46);
  const out = prog(f, 436, 44, easeIO);                 // иРНК уходит из ядра
  const K = f < 112 ? 0 : Math.min(GLEN, Math.floor(pc - G0 + 1.5));
  const spin = f * 0.006;
  const polX = xOf(pc, N, RISE), polY = lerp(5.5, 0.35, drop) + leave * 3.5, polOp = Math.min(drop, 1 - leave);

  const tiles: React.ReactNode[] = []; let prevB: THREE.Vector3 | null = null;
  for (let j = 0; j < K; j++) {
    const x = xOf(G0 + j, N, RISE) + out * 7, y = 2.95 + out * 2.2;
    const age = pc - (G0 + j);
    const pop = prog(f, 112 + (j + 0.4) * (280 / GLEN) * 0.9 - 10, 12);
    const op = (1 - out * 0.9) * clamp(pop);
    const L = TEMPLATE_TO_RNA[TEMPLATE[j]];
    const bb = new THREE.Vector3(x, y + 0.5, 0);
    tiles.push(
      <group key={j} scale={lerp(0.5, 1, clamp(pop))}>
        <Tile p={[x, y, 0]} letter={L} color={BASEC[L]} size={0.4} opacity={op} />
        <Bead p={bb} r={0.14} color="#dfe7f2" opacity={op} emissive={0.2} />
        {prevB && <Link a={prevB} b={bb} r={0.06} color="#dfe7f2" opacity={op} emissive={0.15} />}
        {age < 2.2 && age >= 0 && <Link a={new THREE.Vector3(x, y - 0.22, 0)} b={new THREE.Vector3(x, 1.0, 0)} r={0.03} color="#e4e6e8" opacity={0.5 * (1 - age / 2.2)} />}
        <Glow p={[x, y, 0]} size={1.1} color={BASEC[L]} opacity={0.25 * op} />
      </group>
    );
    prevB = bb;
  }
  const rot = [-0.12, Math.sin(f * 0.012) * 0.28, 0] as [number, number, number];

  return (
    <AbsoluteFill>
      <Backdrop glow={[0.6, 0.5]} strength={0.1} />
      <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 0, 19], fov: 32 }} gl={{ antialias: false }}>
        <Lights />
        <group position={[3.7, -1.5, 0]} rotation={rot} scale={0.88}>
          <DNAHelix seq={TSEQ} spin={spin} reveal={reveal} c={pc} open={openA} />
          {polOp > 0.01 && (
            <group position={[polX, polY, 0]}>
              <mesh scale={[1.75, 1.9, 1.5]}>
                <sphereGeometry args={[1, 40, 28]} />
                <meshStandardMaterial color={C.copper} roughness={0.35} metalness={0.08} transparent depthWrite={false} opacity={0.3 * polOp} emissive={C.copper} emissiveIntensity={0.35} />
              </mesh>
              <Glow p={[0, 0, 0]} size={7} color={C.copper} opacity={0.35 * polOp} />
            </group>
          )}
          {tiles}
        </group>
        <FX strength={1.3} threshold={0.42} />
      </ThreeCanvas>
      <Headline kicker="Этап 1 · ядро клетки" title={'Транскрипция:\nген копируется'} start={4} x={120} y={190} width={700} size={70} />
      <Tag start={150 * k} x={120} y={600} color={C.copper} w={560}>РНК-полимераза расплетает ДНК и читает матричную цепь</Tag>
      <Tag start={290 * k} x={120} y={735} color={C.accent} w={560}>
        <span style={{ fontFamily: MONO, fontWeight: 600 }}>
          <span style={{ color: BASEC['Т'] }}>Т</span>→<span style={{ color: BASEC['А'] }}>А</span>{'  '}
          <span style={{ color: BASEC['А'] }}>А</span>→<span style={{ color: BASEC['У'] }}>У</span>{'  '}
          <span style={{ color: BASEC['Г'] }}>Г</span>→<span style={{ color: BASEC['Ц'] }}>Ц</span>{'  '}
          <span style={{ color: BASEC['Ц'] }}>Ц</span>→<span style={{ color: BASEC['Г'] }}>Г</span>
        </span>{'  '}каждая буква строго по паре
      </Tag>
      <Tag start={420 * k} x={120} y={870} color={C.text2} w={560}>Готовая иРНК выходит из ядра</Tag>
    </AbsoluteFill>
  );
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
