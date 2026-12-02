import React from 'react';
import * as THREE from 'three';
import { Bead, Link, Glow } from './parts';
import { BASEC, DNA_PAIR, bell, clamp01, lerp } from './theme';

export const STRAND1 = '#a4acb3', STRAND2 = '#cfd8dd';

type P = { seq: string[]; spin?: number; rise?: number; R?: number; reveal?: number; c?: number; ow?: number; open?: number; glow?: boolean };
export const xOf = (i: number, n: number, rise: number) => (i - (n - 1) / 2) * rise;

/* двойная спираль вдоль оси X; в «пузыре» (c, ow, open) цепи расходятся: верхняя — матричная */
export const DNAHelix: React.FC<P> = ({ seq, spin = 0, rise = 0.46, R = 1.0, reveal = 1, c = 0, ow = 3.2, open = 0, glow = true }) => {
  const n = seq.length, twist = (Math.PI * 2) / 10, Ro = 1.25;
  const items: React.ReactNode[] = []; let prev1: THREE.Vector3 | null = null, prev2: THREE.Vector3 | null = null, prevVis = 0;
  for (let i = 0; i < n; i++) {
    const vis = clamp01((reveal * (n + 10) - i) / 10);
    const x = xOf(i, n, rise), th = i * twist + spin;
    const o = open * bell(i, c, ow);
    const b1 = new THREE.Vector3(lerp(0, 0, o) + x, lerp(R * Math.cos(th), Ro, o), lerp(R * Math.sin(th), 0, o));
    const b2 = new THREE.Vector3(x, lerp(-R * Math.cos(th), -Ro, o), lerp(-R * Math.sin(th), 0, o));
    const ax = new THREE.Vector3(x, 0, 0), fr = 0.5 - 0.3 * o;
    const e1 = b1.clone().lerp(ax, fr), e2 = b2.clone().lerp(ax, fr);
    const L = seq[i];
    items.push(
      <group key={i}>
        <Bead p={b1} r={0.19} color={STRAND1} opacity={vis} emissive={0.4} />
        <Bead p={b2} r={0.19} color={STRAND2} opacity={vis} emissive={0.5} />
        <Link a={b1} b={e1} r={0.085} color={BASEC[L]} opacity={vis} emissive={0.4} />
        <Link a={b2} b={e2} r={0.085} color={BASEC[DNA_PAIR[L]]} opacity={vis} emissive={0.4} />
        {prev1 && <Link a={prev1} b={b1} r={0.075} color={STRAND1} opacity={Math.min(vis, prevVis)} emissive={0.15} />}
        {prev2 && <Link a={prev2} b={b2} r={0.075} color={STRAND2} opacity={Math.min(vis, prevVis)} emissive={0.18} />}
        {glow && i % 2 === 0 && <Glow p={ax} size={1.5} color="#8db580" opacity={0.16 * vis * (1 - o)} />}
      </group>
    );
    prev1 = b1; prev2 = b2; prevVis = vis;
  }
  return <>{items}</>;
};
