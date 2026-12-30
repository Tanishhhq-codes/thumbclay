export type Motion = 'idle' | 'float' | 'sway' | 'beat' | 'turn' | 'wiggle' | 'breathe';
/** How the live object feels, for showing what your app is doing. */
export type Mood = 'loading' | 'success' | 'error' | 'sleeping';
/** Live 3D can also show a conversation. */
export type LiveMood = Mood | 'listening' | 'thinking' | 'talking';
export type Finish = 'clay' | 'matte' | 'glossy' | 'jelly';
export type Palette = 'press' | 'pastel' | 'toybox' | 'seaside' | 'garden' | 'porcelain';
export type Light = 'studio' | 'window' | 'golden' | 'moon';
export interface ObjectInfo {
  name: string; component: string; label: string; category: string; tags: readonly string[];
  idle: Exclude<Motion, 'idle'>; second?: 'blink' | 'swap' | 'flicker';
  floats: boolean; size: readonly number[]; triangles: number; parts: Readonly<Record<string, number>>;
}
