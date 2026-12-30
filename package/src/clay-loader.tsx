import type { CSSProperties, HTMLAttributes, ReactElement } from 'react';
import { filesUrl } from './base.js';
import type { ClayName } from './picture.js';
import type { Palette } from './types.js';

export interface ClayLoaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** hop: a little wave. orbit: they circle each other. morph: one squashes into the next. Default "hop". */
  variant?: 'hop' | 'orbit' | 'morph';
  /** Up to three objects. Fewer are repeated. */
  items?: readonly ClayName[];
  /** Width and height of one object in pixels. Default 56. */
  size?: number;
  palette?: Palette;
  /** Text for screen readers. Default "Loading". */
  label?: string;
  /** Folder that holds img/. Default: this package on jsDelivr. */
  files?: string;
}

/** An animated loader made of clay objects. Needs thumbclay/styles.css. Works in server components. */
export function ClayLoader({ variant = 'hop', items = ['robot', 'rocket', 'donut'], size = 56, palette = 'press', label = 'Loading', files = filesUrl, className, style, ...rest }: ClayLoaderProps): ReactElement {
  const list = items.length ? items : (['robot'] as const), three = [0, 1, 2].map((i) => list[i % list.length]);
  const box = variant === 'hop' ? { width: size * 3, height: size * 1.4 } : variant === 'orbit' ? { width: size * 2.6, height: size * 2.6 } : { width: size * 1.6, height: size * 1.6 };
  return (
    <div role="status" aria-label={label} {...rest} className={['tcl', `tcl-${variant}`, className].filter(Boolean).join(' ')} style={{ ...box, '--tcl-size': `${size}px`, ...style } as CSSProperties}>
      {three.map((name, i) => <img key={i} alt="" draggable={false} decoding="async" src={`${files}/img/${palette}/${name}.webp`} style={{ '--i': i } as CSSProperties} />)}
    </div>
  );
}
