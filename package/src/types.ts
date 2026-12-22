export type Motion = 'idle' | 'float' | 'sway' | 'beat' | 'turn' | 'wiggle' | 'breathe';
export type Finish = 'clay' | 'matte' | 'glossy' | 'jelly';
export type Palette = 'press' | 'pastel' | 'toybox' | 'seaside' | 'garden' | 'porcelain';
export type Light = 'studio' | 'window' | 'golden' | 'moon';
export interface ObjectInfo {
  name: string; component: string; label: string; category: string; tags: readonly string[];
  idle: Exclude<Motion, 'idle'>; second?: 'blink' | 'swap' | 'flicker';
  floats: boolean; size: readonly number[]; triangles: number; parts: Readonly<Record<string, number>>;
}
