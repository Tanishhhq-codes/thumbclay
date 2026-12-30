'use client';
import { useEffect, useState, type CSSProperties, type HTMLAttributes, type ReactElement } from 'react';
import { picture, type ClayName } from './picture.js';
import type { Mood, Palette } from './types.js';

export interface ClayBuddyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Default "robot". */
  name?: ClayName;
  /** What your app is doing, such as the mood from useClayStatus(). It wins over sleep. */
  status?: Mood;
  /** Milliseconds without input before it dozes off. Default 30000. */
  idleAfter?: number;
  /** Default "bottom-right". */
  corner?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /** Default 72. */
  size?: number;
  palette?: Palette;
  files?: string;
}

/** A small character in the corner: it dozes when the user is away and reacts to your app. Needs thumbclay/styles.css. */
export function ClayBuddy({ name = 'robot', status, idleAfter = 30_000, corner = 'bottom-right', size = 72, palette, files, style, ...rest }: ClayBuddyProps): ReactElement {
  const [away, setAway] = useState(false);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const wake = () => { setAway(false); clearTimeout(id); id = setTimeout(() => setAway(true), idleAfter); };
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll'];
    events.forEach((e) => addEventListener(e, wake, { passive: true })); wake();
    return () => { clearTimeout(id); events.forEach((e) => removeEventListener(e, wake)); };
  }, [idleAfter]);
  const [y, x] = corner.split('-'), mood = status ?? (away ? 'sleeping' : undefined);
  return (
    <div aria-hidden="true" {...rest} style={{ position: 'fixed', [y]: 16, [x]: 16, zIndex: 50, lineHeight: 0, ...style } as CSSProperties}>
      {picture(name, { size, palette, files, mood, motion: mood ? undefined : 'idle', press: true, shadow: true })}
    </div>
  );
}
