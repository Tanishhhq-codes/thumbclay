import type { Finish, Light, Palette } from './types.js';

/** Eight colours each: base, second, third, accent, plant, bright, pale, dark. */
export const palettes: { id: Palette; label: string; colors: string[] }[] = [
  { id: 'press', label: 'Press', colors: ['#f2d79c', '#b9a3dc', '#a6c1de', '#e07f62', '#9cc09a', '#f0b84e', '#fcf4e6', '#46365c'] },
  { id: 'pastel', label: 'Pastel', colors: ['#f9e0b0', '#c9b2e6', '#a9d0f5', '#f79aaa', '#8fd6ae', '#fbce58', '#fff8ee', '#4a3b66'] },
  { id: 'toybox', label: 'Toybox', colors: ['#f79a32', '#7b45d6', '#23a0e0', '#ef3b3b', '#17b58a', '#ffc51e', '#fff6e8', '#4a2418'] },
  { id: 'seaside', label: 'Seaside', colors: ['#fbd9a5', '#f2845a', '#3b93a4', '#e9504f', '#79bba6', '#ffc058', '#fff1da', '#23415c'] },
  { id: 'garden', label: 'Garden', colors: ['#ead7ae', '#b27a4e', '#86b9b0', '#e0745a', '#5a9457', '#e6b13f', '#f8f2e0', '#2f4030'] },
  { id: 'porcelain', label: 'Porcelain', colors: ['#f4f0ea', '#e2ddeb', '#e2ebf1', '#f3e1df', '#e1ebe3', '#f4ebd5', '#ffffff', '#9d97aa'] },
];
export const finishes: { id: Finish; label: string }[] = [
  { id: 'clay', label: 'Clay' }, { id: 'matte', label: 'Matte' }, { id: 'glossy', label: 'Glossy' }, { id: 'jelly', label: 'Translucent' },
];
export interface LightSetup { id: Light; label: string; angle: number; height: number; soft: number; key: string; power: number; sky: string; ground: string; fill: number }
/** angle: where the light stands, in degrees round the object. height: degrees above the ground. soft: how large the light is. */
export const lights: LightSetup[] = [
  { id: 'studio', label: 'Studio', angle: -42, height: 50, soft: 0.5, key: '#fff4e6', power: 2.7, sky: '#fbf7ff', ground: '#d9c9cf', fill: 1.25 },
  { id: 'window', label: 'Window', angle: -68, height: 32, soft: 0.26, key: '#fff0d8', power: 3.2, sky: '#d9e5fb', ground: '#b9adb4', fill: 1.05 },
  { id: 'golden', label: 'Golden hour', angle: 58, height: 24, soft: 0.2, key: '#ffc18a', power: 3.6, sky: '#ddd3fb', ground: '#caa0a0', fill: 1.1 },
  { id: 'moon', label: 'Moonlight', angle: 36, height: 56, soft: 0.35, key: '#d3deff', power: 2.2, sky: '#a9b2ee', ground: '#5a5490', fill: 1.15 },
];
export const by = <T extends { id: string }>(list: readonly T[], id: string | undefined): T => list.find((x) => x.id === id) ?? list[0];
