// Ready-made scenes. x and y are the middle of an object, size is its width: all in percent of the scene.
// x and size are measured against the scene's width, y against its height. Later items sit in front.
import type { Palette } from './types.js';

export interface SceneItem { name: string; x: number; y: number; size: number; palette?: Palette }
export interface Scene { label: string; background: string; items: SceneItem[] }

export const scenes = {
  desk: { label: 'Desk', background: '#d9cdee', items: [
    { name: 'plant', x: 17, y: 50, size: 26 }, { name: 'computer', x: 48, y: 46, size: 42 }, { name: 'headphones', x: 81, y: 49, size: 25 },
    { name: 'coffee', x: 28, y: 73, size: 20 }, { name: 'notebook', x: 72, y: 74, size: 19 }, { name: 'pencil', x: 87, y: 78, size: 15 }] },
  launch: { label: 'Launch', background: '#c5d8ea', items: [
    { name: 'cloud', x: 20, y: 30, size: 24 }, { name: 'star', x: 82, y: 22, size: 13 }, { name: 'moon', x: 70, y: 40, size: 18 },
    { name: 'rocket', x: 48, y: 47, size: 44 }, { name: 'laptop', x: 20, y: 74, size: 27 }, { name: 'robot', x: 80, y: 71, size: 27 }] },
  treats: { label: 'Treats', background: '#f6e3b4', items: [
    { name: 'cupcake', x: 20, y: 52, size: 30 }, { name: 'pizza', x: 80, y: 52, size: 29 }, { name: 'icecream', x: 50, y: 43, size: 36 },
    { name: 'donut', x: 34, y: 74, size: 23 }, { name: 'coffee', x: 66, y: 73, size: 23 }] },
  garden: { label: 'Garden', background: '#c9dac2', items: [
    { name: 'rainbow', x: 50, y: 30, size: 40 }, { name: 'cactus', x: 22, y: 60, size: 33 }, { name: 'flower', x: 76, y: 58, size: 30 },
    { name: 'mushroom', x: 49, y: 68, size: 29 }, { name: 'bug', x: 86, y: 80, size: 14 }] },
} satisfies Record<string, Scene>;
