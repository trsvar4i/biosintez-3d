import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from './rounded';

const UP = new THREE.Vector3(0, 1, 0);

/* цилиндр между двумя точками */
export const Link: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r?: number; color: string; opacity?: number; emissive?: number }> = ({ a, b, r = 0.05, color, opacity = 1, emissive = 0.25 }) => {
  const dir = b.clone().sub(a); const len = dir.length();
  if (len < 1e-4 || opacity <= 0.001) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} emissive={color} emissiveIntensity={emissive} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
};

export const Bead: React.FC<{ p: THREE.Vector3 | [number, number, number]; r?: number; color: string; opacity?: number; emissive?: number }> = ({ p, r = 0.2, color, opacity = 1, emissive = 0.3 }) => {
  if (opacity <= 0.001) return null;
  return (
    <mesh position={p as any}>
      <sphereGeometry args={[r, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} emissive={color} emissiveIntensity={emissive} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
};

/* мягкое свечение: спрайт с радиальной текстурой и аддитивным смешиванием */
let _glow: THREE.CanvasTexture | null = null;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.25, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c); _glow.colorSpace = THREE.SRGBColorSpace; return _glow;
}
export const Glow: React.FC<{ p: THREE.Vector3 | [number, number, number]; size?: number; color: string; opacity?: number }> = ({ p, size = 1, color, opacity = 0.5 }) => {
  const map = useMemo(glowTex, []);
  if (opacity <= 0.001) return null;
  return (
    <sprite position={p as any} scale={[size, size, 1]}>
      <spriteMaterial map={map} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
};

/* плитка основания с буквой */
const letterCache: Record<string, THREE.CanvasTexture> = {};
export function letterTexture(ch: string, color = '#0c0e10') {
  const key = ch + color;
  if (letterCache[key]) return letterCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!; x.fillStyle = color; x.font = '600 170px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; letterCache[key] = t; return t;
}
export const Tile: React.FC<{ p: [number, number, number]; letter: string; color: string; size?: number; opacity?: number }> = ({ p, letter, color, size = 0.42, opacity = 1 }) => {
  if (opacity <= 0.001) return null;
  return (
    <group position={p}>
      <RoundedBox size={[size, size, size * 0.5]} color={color} opacity={opacity} />
      <mesh position={[0, 0, size * 0.3]}>
        <planeGeometry args={[size * 0.8, size * 0.8]} />
        <meshBasicMaterial map={letterTexture(letter)} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
      </mesh>
    </group>
  );
};

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.75} />
    <directionalLight position={[6, 8, 10]} intensity={1.7} />
    <directionalLight position={[-8, 3, -6]} intensity={1.3} color="#b8cfc0" />
    <pointLight position={[0, 2, 6]} intensity={30} color="#cfe6d2" distance={20} />
  </>
);

/* свечение как на сайте: bloom + кинематографичная тональная коррекция */
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
export const FX: React.FC<{ strength?: number; threshold?: number; radius?: number }> = ({ strength = 1.3, threshold = 0.4, radius = 0.85 }) => (
  <EffectComposer multisampling={4}>
    <Bloom intensity={strength} luminanceThreshold={threshold} luminanceSmoothing={0.3} mipmapBlur radius={radius} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>
);

/* текстовая подпись в 3D (плоскость с канвас-текстурой) */
const labelCache: Record<string, THREE.CanvasTexture> = {};
function labelTex(text: string, color: string, bg: boolean) {
  const key = text + color + bg;
  if (labelCache[key]) return labelCache[key];
  const c = document.createElement('canvas'); c.width = 640; c.height = 160;
  const x = c.getContext('2d')!;
  if (bg) { x.fillStyle = 'rgba(20,23,26,0.92)'; x.strokeStyle = '#363c43'; x.lineWidth = 3; x.beginPath(); (x as any).roundRect(6, 6, 628, 148, 14); x.fill(); x.stroke(); }
  let fs = 76; x.font = `500 ${fs}px "Golos Text", sans-serif`;
  while (x.measureText(text).width > 580 && fs > 28) { fs -= 3; x.font = `500 ${fs}px "Golos Text", sans-serif`; }
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 320, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; labelCache[key] = t; return t;
}
export const Label: React.FC<{ p: [number, number, number] | THREE.Vector3; text: string; w?: number; opacity?: number; color?: string; bg?: boolean }> = ({ p, text, w = 2.6, opacity = 1, color = '#e4e6e8', bg = true }) => {
  if (opacity <= 0.01) return null;
  return (
    <mesh position={p as any} renderOrder={20}>
      <planeGeometry args={[w, w / 4]} />
      <meshBasicMaterial map={labelTex(text, color, bg)} transparent opacity={opacity} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
