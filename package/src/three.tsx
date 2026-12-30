'use client';
import { useEffect, useRef, type HTMLAttributes, type Ref } from 'react';
import type { ClayName } from './picture.js';
import { Stage } from './stage.js';
import type { Finish, Light, Mood, Motion, Palette } from './types.js';

export interface Clay3DProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onPress'> {
  name: ClayName; palette?: Palette; finish?: Finish;
  /** Colours for single parts, such as { body: "#e07f62" }. */
  colors?: Record<string, string>;
  light?: Light; motion?: Motion;
  /** React to your app: loading, success, error or sleeping. Replaces motion while set. */
  mood?: Mood;
  /** Move in steps, like claymation. */
  stopMotion?: boolean;
  /** A soft squish when pressed. Default false. */
  sound?: boolean;
  /** Width and height in pixels. Leave it out to fill the parent. */
  size?: number;
  yaw?: number; pitch?: number; zoom?: number;
  /** Press to dent, drag to turn. Default true. */
  interactive?: boolean;
  /** Turn towards the pointer. */
  follow?: boolean;
  /** Roll into a ball and unfold when the name changes. Default true. */
  morph?: boolean;
  shadow?: boolean; label?: string; files?: string; onPress?: () => void;
  /** The stage behind it, for png() and glb(). */
  stageRef?: Ref<Stage | null>;
}
/** A live clay object. Needs three. */
export function Clay3D({ name, palette = 'press', finish = 'clay', colors, light = 'studio', motion, mood, stopMotion = false, sound = false, size, yaw, pitch, zoom = 1, interactive = true, follow = false, morph = true, shadow = true, label, files, onPress, stageRef, style, ...rest }: Clay3DProps) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), press = useRef(onPress), shown = useRef<string>(''); press.current = onPress;
  useEffect(() => {
    const s = new Stage(canvas.current!, { yaw, pitch, files, follow, still: matchMedia('(prefers-reduced-motion: reduce)').matches }); stage.current = s; shown.current = '';
    s.onpress = () => press.current?.(); if (interactive) s.controls(); if (typeof stageRef === 'function') stageRef(s); else if (stageRef) stageRef.current = s;
    return () => { s.dispose(); stage.current = null; if (typeof stageRef === 'function') stageRef(null); else if (stageRef) stageRef.current = null; };
  }, [interactive, follow, files]);
  useEffect(() => { stage.current?.setLight(light); }, [light, interactive, follow, files]);
  useEffect(() => { const s = stage.current; if (s) { s.motion = motion ?? 'none'; s.zoom = zoom; s.wake(); } }, [motion, zoom, interactive, follow, files]);
  useEffect(() => { const s = stage.current; if (s) { s.mood = mood; s.wake(); } }, [mood, interactive, follow, files]);
  useEffect(() => { const s = stage.current; if (s) { s.stopMotion = stopMotion; s.sound = sound; s.wake(); } }, [stopMotion, sound, interactive, follow, files]);
  const tint = JSON.stringify(colors ?? {});
  useEffect(() => {
    const s = stage.current; if (!s) return; const look = { name, palette, finish, colors: JSON.parse(tint) }, change = shown.current && shown.current !== name; shown.current = name;
    (change && morph ? s.become(look) : s.set(look, shadow)).catch((e) => console.error(`thumbclay: could not load "${name}"`, e));
  }, [name, palette, finish, tint, shadow, interactive, follow, files]);
  // A canvas cannot be reused after its context is gone, so a new stage gets a new one.
  return <div {...rest} style={{ position: 'relative', width: size ?? '100%', height: size ?? '100%', ...style }}><canvas key={`${interactive}${follow}${files}`} ref={canvas} role="img" aria-label={label ?? name} tabIndex={interactive ? 0 : -1} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'pan-y' }} /></div>;
}
export { Stage } from './stage.js';
export type { Look, PNGOptions, StageOptions } from './stage.js';
