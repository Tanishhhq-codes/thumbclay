import type { CSSProperties, ReactElement } from 'react';
import { avatarFor } from './avatar.js';
import { picture, type PictureProps } from './picture.js';

export interface ClayAvatarProps extends PictureProps {
  /** Anything that identifies someone: a name, an email or an id. It is not written into the page. */
  name: string;
  /** Default "circle". */
  shape?: 'circle' | 'squircle' | 'square';
  /** Backdrop colour. Leave it out to get one from the name, or pass "transparent". */
  background?: string;
}

const radius = { circle: '50%', squircle: '30%', square: '0' };

/** A clay avatar that stays the same for the same name. Works in server components. */
export function ClayAvatar({ name, size = 48, shape = 'circle', palette, background, motion, mood, play, press, stopMotion, shadow, files, label, className, style, ...rest }: ClayAvatarProps): ReactElement {
  const a = avatarFor(name), inner = Math.round(size * 0.8);
  return (
    <span {...rest} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} className={className}
      style={{ display: 'inline-flex', flex: 'none', alignItems: 'center', justifyContent: 'center', width: size, height: size, overflow: 'hidden', borderRadius: radius[shape], background: background ?? a.background, lineHeight: 0, ...style } as CSSProperties}>
      {picture(a.object, { size: inner, palette: palette ?? a.palette, motion, mood, play, press, stopMotion, shadow, files })}
    </span>
  );
}
