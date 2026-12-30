import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from 'react';
import { picture, type ClayName } from './picture.js';
import type { Mood, Palette } from './types.js';

export type StateKind = 'loading' | 'empty' | 'success' | 'error' | 'not-found' | 'offline';
export interface ClayStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  kind: StateKind;
  /** Replaces the ready-made heading. */
  title?: ReactNode;
  /** Replaces the ready-made sentence. */
  message?: ReactNode;
  /** Another object in place of the ready-made one. */
  name?: ClayName;
  /** Width and height of the object in pixels. Default 128. */
  size?: number;
  palette?: Palette;
  /** Move like claymation. */
  stopMotion?: boolean;
  /** A burst of clay confetti. Default: on for success. */
  confetti?: boolean;
  /** Folder that holds img/. Default: this package on jsDelivr. */
  files?: string;
}

const states: Record<StateKind, { name: ClayName; mood: Mood; title: string; message: string }> = {
  loading: { name: 'coffee', mood: 'loading', title: 'Loading', message: 'This will only take a moment.' },
  empty: { name: 'folder', mood: 'sleeping', title: 'Nothing here yet', message: 'New items will show up here.' },
  success: { name: 'star', mood: 'success', title: 'All done', message: 'That worked.' },
  error: { name: 'bug', mood: 'error', title: 'Something went wrong', message: 'Please try again.' },
  'not-found': { name: 'magnifier', mood: 'error', title: 'Page not found', message: 'Check the address, or go back.' },
  offline: { name: 'cloud', mood: 'sleeping', title: 'You are offline', message: 'Check your connection.' },
};

/** A whole app state: a clay object in the right mood, a heading, a sentence and your buttons. Needs thumbclay/styles.css. Works in server components. */
export function ClayState({ kind, title, message, name, size = 128, palette, stopMotion, confetti = kind === 'success', files, style, children, ...rest }: ClayStateProps): ReactElement {
  const s = states[kind];
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} {...rest} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: 24, ...style }}>
      <span style={{ position: 'relative', display: 'inline-block' }}>
        {picture(name ?? s.name, { size, palette, mood: s.mood, stopMotion, files, shadow: true })}
        {confetti && <span className="tc-confetti" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--x': `${Math.round(Math.cos(i * Math.PI / 6) * size * (i % 2 ? 0.75 : 0.58))}px`, '--y': `${Math.round(Math.sin(i * Math.PI / 6) * size * (i % 2 ? 0.75 : 0.58))}px`, background: ['#e07f62', '#f0b84e', '#9cc09a', '#b9a3dc'][i % 4] } as CSSProperties} />)}</span>}
      </span>
      <strong style={{ fontSize: '1.25em' }}>{title ?? s.title}</strong>
      <span style={{ opacity: 0.75 }}>{message ?? s.message}</span>
      {children}
    </div>
  );
}
