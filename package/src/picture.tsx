import type { CSSProperties, HTMLAttributes, ReactElement } from 'react';
import { filesUrl } from './base.js';
import { objects } from './data.js';
import type { Mood, Motion, ObjectInfo, Palette } from './types.js';

export type ClayName = (typeof objects)[number]['name'];
export interface PictureProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Width and height in pixels. Default 96. */
  size?: number;
  /** Colours to use. Default "press". */
  palette?: Palette;
  /** A small looping movement. "idle" picks the one that suits the object. Needs thumbclay/styles.css. */
  motion?: Motion;
  /** React to your app: loading, success, error or sleeping. Replaces motion while set. Needs thumbclay/styles.css. */
  mood?: Mood;
  /** Move all the time, or only under the pointer. Default "always". */
  play?: 'always' | 'hover';
  /** Squash when pressed. */
  press?: boolean;
  /** Move in steps, like claymation. Needs thumbclay/styles.css. */
  stopMotion?: boolean;
  /** A soft shadow on the ground. */
  shadow?: boolean;
  /** Text for screen readers. Leave it out for decoration. */
  label?: string;
  /** Folder that holds img/ and objects/. Default: this package on jsDelivr. */
  files?: string;
}
export interface ClayProps extends PictureProps { name: ClayName }

// Neighbours start at different moments, the same on the server and in the browser.
const offset = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return `${(-h / 200).toFixed(2)}s`; };
export function picture(name: string, { size = 96, palette = 'press', motion, mood, play = 'always', press, stopMotion, shadow, label, files = filesUrl, className, style, ...rest }: PictureProps, own?: string[]): ReactElement {
  const o = objects.find((x) => x.name === name) as ObjectInfo | undefined, kind = mood ? undefined : motion === 'idle' ? o?.idle : motion, shut = mood === 'sleeping' && o?.second === 'blink';
  const src = (f: string, i: number) => (own?.[i] && palette === 'press' ? own[i] : `${files}/img/${palette}/${name}${f}.webp`);
  const img = { alt: '', width: size, height: size, draggable: false, decoding: 'async' as const };
  return (
    <span {...rest} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} className={['tc', kind && `tc-${kind}`, mood && `tc-mood-${mood}`, play === 'hover' && 'tc-on-hover', press && 'tc-press', stopMotion && 'tc-stop', className].filter(Boolean).join(' ')}
      style={{ position: 'relative', display: 'inline-block', width: size, height: size, lineHeight: 0, '--tc-at': offset(name), ...style } as CSSProperties}>
      {shadow && <i className="tc-shadow" />}
      <span className="tc-body" style={{ position: 'absolute', inset: 0 }}>
        <img {...img} src={src('', 0)} />
        {((kind && o?.second) || shut) && <img {...img} src={src('-2', 1)} className={`tc-second tc-${shut ? 'shut' : o!.second}`} style={{ position: 'absolute', inset: 0, opacity: 0 }} />}
      </span>
    </span>
  );
}
/** Any object by name. The picture loads from jsDelivr, or from `files`. */
export function Clay({ name, ...p }: ClayProps): ReactElement { return picture(name, p); }
