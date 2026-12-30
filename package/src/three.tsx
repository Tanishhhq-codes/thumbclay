'use client';
import { useEffect, useRef, type HTMLAttributes, type Ref } from 'react';
import { hear } from './hear.js';
import { mascot } from './mascot.js';
import type { ClayName } from './picture.js';
import { Stage, type Look } from './stage.js';
import type { Finish, Light, LiveMood, Motion, Palette } from './types.js';

interface LiveProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onPress'> {
  finish?: Finish;
  /** Colours for single parts, such as { body: "#e07f62" }. */
  colors?: Record<string, string>;
  light?: Light; motion?: Motion;
  /** React to your app: loading, success, error, sleeping, listening, thinking or talking. Replaces motion while set. */
  mood?: LiveMood;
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
export interface Clay3DProps extends LiveProps { name: ClayName; palette?: Palette }
export interface ClayMascotProps extends LiveProps {
  /** Your app's name. The same name always gives the same character. */
  name: string;
  /** Another character for the same name: 0, 1, 2 and so on. */
  variant?: number;
  /** Sound that moves the mouth while mood is "talking": an audio element or a MediaStream. Without it the mouth moves by itself. */
  audio?: HTMLMediaElement | MediaStream | null;
}
/** A live clay object. Needs three. */
export function Clay3D({ name, palette = 'press', ...rest }: Clay3DProps) { return <Live {...rest} id={name} palette={palette} label={rest.label ?? name} />; }
/** A clay character made from a name. It listens, thinks, talks and sleeps. Needs three. */
export function ClayMascot({ name, variant = 0, motion = 'idle', yaw = -14, pitch = 8, zoom = 1.3, ...rest }: ClayMascotProps) { return <Live {...rest} motion={motion} yaw={yaw} pitch={pitch} zoom={zoom} id={name} variant={variant} label={rest.label ?? `${name} mascot`} />; }

function Live({ id: name, variant, audio, palette, finish = 'clay', colors, light = 'studio', motion, mood, stopMotion = false, sound = false, size, yaw, pitch, zoom = 1, interactive = true, follow = false, morph = true, shadow = true, label, files, onPress, stageRef, style, ...rest }: LiveProps & { id: string; variant?: number; palette?: Palette; audio?: HTMLMediaElement | MediaStream | null }) {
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
  useEffect(() => { const s = stage.current; if (s && audio) return hear(s, audio); }, [audio, interactive, follow, files]);
  const tint = JSON.stringify(colors ?? {});
  useEffect(() => {
    const s = stage.current; if (!s) return; const own = JSON.parse(tint), made = variant === undefined ? null : mascot(name, { variant, files });
    const look: Look = made ? { ...made, finish, colors: { ...made.colors, ...own } } : { name, palette, finish, colors: own }, change = shown.current && shown.current !== look.name; shown.current = look.name;
    (change && morph ? s.become(look) : s.set(look, shadow)).catch((e) => console.error(`thumbclay: could not load "${name}"`, e));
  }, [name, variant, palette, finish, tint, shadow, interactive, follow, files]);
  // A canvas cannot be reused after its context is gone, so a new stage gets a new one.
  return <div {...rest} style={{ position: 'relative', width: size ?? '100%', height: size ?? '100%', ...style }}><canvas key={`${interactive}${follow}${files}`} ref={canvas} role="img" aria-label={label ?? name} tabIndex={interactive ? 0 : -1} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'pan-y' }} /></div>;
}
export { Stage } from './stage.js';
export { hear } from './hear.js';
export { mascot, mascotCount, mascotTraits, type MascotTraits } from './mascot.js';
export type { Look, PNGOptions, StageOptions } from './stage.js';
