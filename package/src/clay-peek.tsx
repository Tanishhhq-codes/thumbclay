import type { CSSProperties, HTMLAttributes, ReactElement } from 'react';
import { picture, type ClayName } from './picture.js';
import type { Palette } from './types.js';

export interface ClayPeekProps extends HTMLAttributes<HTMLDivElement> {
  name: ClayName;
  /** Default 64. */
  size?: number;
  /** Where along the top edge, in percent. Default 75. */
  at?: number;
  palette?: Palette;
  files?: string;
}

/** An object that peeks over the top of your card and ducks when the pointer comes. Give the card a solid background. Needs thumbclay/styles.css. */
export function ClayPeek({ name, size = 64, at = 75, palette, files, children, className, style, ...rest }: ClayPeekProps): ReactElement {
  return (
    <div {...rest} className={['tc-peek', className].filter(Boolean).join(' ')} style={{ position: 'relative', paddingTop: size * 0.7, ...style }}>
      <span className="tc-peeker" aria-hidden="true" style={{ position: 'absolute', top: 0, left: `${at}%`, marginLeft: -size / 2, lineHeight: 0 } as CSSProperties}>{picture(name, { size, palette, files })}</span>
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
