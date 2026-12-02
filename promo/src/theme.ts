import { Easing, interpolate } from 'remotion';

export const C = {
  bg: '#0c0e10', panel: '#14171a', panel2: '#1a1e22', line: '#262b30', line2: '#363c43',
  text: '#e4e6e8', text2: '#c3c8cd', muted: '#838b93', accent: '#8db580', bad: '#d0614f', warn: '#d4a843', copper: '#b98a5e'
};
/* Цвета нуклеотидов и аминокислот те же, что в модели */
export const BASEC: Record<string, string> = { 'А': '#4f9a5e', 'У': '#b5566f', 'Т': '#c0504d', 'Г': '#c9a23a', 'Ц': '#4a78b5' };
export const AAC = { np: '#6d8fb8', pol: '#5f9a72', pos: '#b8574d', neg: '#8f5f95' };
export const DNA_PAIR: Record<string, string> = { 'А': 'Т', 'Т': 'А', 'Г': 'Ц', 'Ц': 'Г' };
export const TEMPLATE_TO_RNA: Record<string, string> = { 'Т': 'А', 'А': 'У', 'Г': 'Ц', 'Ц': 'Г' };
export const RNA_PAIR: Record<string, string> = { 'А': 'У', 'У': 'А', 'Г': 'Ц', 'Ц': 'Г' };

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIO = Easing.bezier(0.65, 0, 0.35, 1);

/* прогресс 0..1 от кадра start длиной dur */
export const prog = (f: number, start: number, dur: number, e: (t: number) => number = ease) =>
  interpolate(f, [start, start + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const bell = (x: number, c: number, w: number) => { const d = Math.abs(x - c) / w; return d >= 1 ? 0 : 0.5 + 0.5 * Math.cos(d * Math.PI); };

export function rnd(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* эффект «расшифровки»: символы по очереди становятся буквами текста */
const GLYPHS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789';
export function decrypt(text: string, t: number, frame: number): string {
  if (t >= 1) return text;
  const r = rnd(7);
  return [...text].map((ch, i) => {
    if (ch === ' ' || ch === '\n') return ch;
    const at = (i / text.length) * 0.75 + r() * 0.2;
    if (t > at + 0.08) return ch;
    const g = rnd(i * 977 + Math.floor(frame / 2) * 131)();
    return GLYPHS[Math.floor(g * GLYPHS.length)];
  }).join('');
}
