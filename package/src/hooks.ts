'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Light, Mood } from './types.js';

/**
 * The mood of a task: loading while it runs, then success or error, then nothing again.
 * Pass a promise, or call track() with one. reset is how long the result shows, in milliseconds (0 keeps it).
 */
export function useClayStatus(promise?: PromiseLike<unknown> | null, { reset = 2400 }: { reset?: number } = {}) {
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const turn = useRef(0), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const track = useCallback(<T,>(task: PromiseLike<T>): PromiseLike<T> => {
    const mine = ++turn.current; clearTimeout(timer.current); setMood('loading');
    const done = (m: Mood) => { if (mine !== turn.current) return; setMood(m); if (reset > 0) timer.current = setTimeout(() => setMood(undefined), reset); };
    task.then(() => done('success'), () => done('error'));
    return task;
  }, [reset]);
  useEffect(() => { if (promise) track(promise); }, [promise, track]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { mood, track };
}

/** The light that suits an hour of the day, and whether clay should be asleep. */
export function clayTime(date: Date): { light: Light; mood: Mood | undefined } {
  const h = date.getHours();
  const light: Light = h >= 6 && h < 11 ? 'window' : h >= 11 && h < 17 ? 'studio' : h >= 17 && h < 20 ? 'golden' : 'moon';
  return { light, mood: h >= 23 || h < 6 ? 'sleeping' : undefined };
}

/** clayTime() for the visitor's clock, checked every minute. Starts as daytime, so the server and browser agree. */
export function useClayTime() {
  const [now, setNow] = useState<ReturnType<typeof clayTime>>({ light: 'studio', mood: undefined });
  useEffect(() => { const tick = () => setNow(clayTime(new Date())); tick(); const id = setInterval(tick, 60_000); return () => clearInterval(id); }, []);
  return now;
}
