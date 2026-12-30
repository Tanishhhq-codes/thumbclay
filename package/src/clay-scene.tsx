import type { CSSProperties, HTMLAttributes, ReactElement } from 'react';
import { filesUrl } from './base.js';
import { objects } from './data.js';
import type { SceneItem } from './scenes.js';
import type { Mood, Motion, ObjectInfo, Palette } from './types.js';

export interface ClaySceneProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: readonly (SceneItem & { motion?: Motion; mood?: Mood })[];
  /** Backdrop colour. Default "#d9cdee". Pass "transparent" for none. */
  background?: string;
  /** Width divided by height. Default 1.6. */
  ratio?: number;
  /** Colours for items that do not set their own. Default "press". */
  palette?: Palette;
  /** A soft shadow under each object. Default true. */
  shadow?: boolean;
  /** Text for screen readers. Leave it out for decoration. */
  label?: string;
  /** Folder that holds img/. Default: this package on jsDelivr. */
  files?: string;
}

/** Several objects arranged together. It fills the width it is given. Works in server components. */
export function ClayScene({ items, background = '#d9cdee', ratio = 1.6, palette = 'press', shadow = true, label, files = filesUrl, style, ...rest }: ClaySceneProps): ReactElement {
  return (
    <div {...rest} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      style={{ position: 'relative', width: '100%', aspectRatio: String(ratio), overflow: 'hidden', background, lineHeight: 0, ...style }}>
      {items.map((it, i) => {
        const o = objects.find((x) => x.name === it.name) as ObjectInfo | undefined, kind = it.mood ? undefined : it.motion === 'idle' ? o?.idle : it.motion;
        const shut = it.mood === 'sleeping' && o?.second === 'blink';
        return (
          <span key={i} className={['tc', kind && `tc-${kind}`, it.mood && `tc-mood-${it.mood}`].filter(Boolean).join(' ')} style={{ position: 'absolute', left: `${it.x}%`, top: `${it.y}%`, width: `${it.size}%`, aspectRatio: '1', transform: 'translate(-50%, -50%)', '--tc-at': `${-i * 0.7}s` } as CSSProperties}>
            {shadow && <i style={{ position: 'absolute', left: '18%', right: '18%', bottom: '1%', height: '11%', background: 'radial-gradient(closest-side, #2d1b4659, #2d1b4600)' }} />}
            <span className="tc-body" style={{ position: 'absolute', inset: 0 }}>
              <img alt="" draggable={false} decoding="async" src={`${files}/img/${it.palette ?? palette}/${it.name}.webp`} style={{ width: '100%', height: '100%' }} />
              {shut && <img alt="" draggable={false} decoding="async" className="tc-second tc-shut" src={`${files}/img/${it.palette ?? palette}/${it.name}-2.webp`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />}
            </span>
          </span>
        );
      })}
    </div>
  );
}
