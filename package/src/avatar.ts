// The same text always gives the same clay avatar. No React here, so it works anywhere.
import type { Palette } from './types.js';

// These three lists are fixed. Changing one changes which avatar people already have,
// so new objects are not added to the pool without a major version.
export const avatarObjects = [
  'bolt', 'branch', 'bug', 'bulb', 'cactus', 'camera', 'chat', 'cloud', 'coffee', 'computer', 'cupcake', 'cursor', 'database',
  'donut', 'envelope', 'flower', 'folder', 'gamepad', 'gear', 'headphones', 'heart', 'icecream', 'knot', 'laptop', 'lock',
  'magnifier', 'moon', 'mushroom', 'notebook', 'pencil', 'phone', 'pizza', 'plant', 'rainbow', 'robot', 'rocket', 'squiggle', 'star', 'terminal',
] as const;
export const avatarPalettes: readonly Palette[] = ['press', 'pastel', 'toybox', 'seaside', 'garden'];
export const avatarBackdrops = ['#d9cdee', '#f6e3b4', '#c9dac2', '#f2c9ba', '#c5d8ea'] as const;

export interface Avatar { object: (typeof avatarObjects)[number]; palette: Palette; background: string }

// FNV-1a, with a salt so the three choices do not move together.
const hash = (text: string) => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); return (h ^ (h >>> 13)) >>> 0; };
const pick = <T>(list: readonly T[], seed: string) => list[hash(seed) % list.length]!;

/** Which object, palette and backdrop belong to this name. Capitals and outer spaces do not matter. */
export function avatarFor(name: string): Avatar {
  const seed = name.trim().toLowerCase();
  return { object: pick(avatarObjects, `object:${seed}`), palette: pick(avatarPalettes, `palette:${seed}`), background: pick(avatarBackdrops, `backdrop:${seed}`) };
}
