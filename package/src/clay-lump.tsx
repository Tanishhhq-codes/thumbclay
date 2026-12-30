'use client';
import { useEffect, useState, type CSSProperties, type ReactElement } from 'react';
import { picture, type ClayName, type PictureProps } from './picture.js';
import { by, palettes } from './looks.js';

export interface ClayLumpProps extends PictureProps { name: ClayName }

/** Like Clay, but when name changes it squashes into a ball and reshapes into the new object. Needs thumbclay/styles.css. */
export function ClayLump({ name, size = 96, ...rest }: ClayLumpProps): ReactElement {
  const [shown, setShown] = useState(name), [step, setStep] = useState<'' | 'ball' | 'out'>('');
  useEffect(() => {
    if (name === shown) return;
    setStep('ball');
    const id = setTimeout(() => { setShown(name); setStep('out'); }, 320);
    return () => clearTimeout(id);
  }, [name, shown]);
  useEffect(() => { if (step !== 'out') return; const id = setTimeout(() => setStep(''), 450); return () => clearTimeout(id); }, [step]);
  return (
    <span className={step ? `tc-lump tc-lump-${step}` : 'tc-lump'} style={{ position: 'relative', display: 'inline-block', width: size, height: size, lineHeight: 0, '--tc-lump': by(palettes, rest.palette).colors[1] } as CSSProperties}>
      {picture(shown, { size, ...rest })}
      <i aria-hidden="true" />
    </span>
  );
}
