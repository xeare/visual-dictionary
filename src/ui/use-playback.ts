import { useEffect, useState } from 'react';
import { player } from './Picture';
import { isOneOf, useStored } from './use-stored';

export const speeds = [0.25, 0.5, 1, 2, 4] as const;

/** Whether the selected picture moves, and how fast. Nothing else ever plays. */
export function usePlayback() {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [speed, setSpeed] = useStored<number>('speed', 1, isOneOf<number>(speeds));
  useEffect(() => player.setSpeed(speed), [speed]);
  useEffect(() => player.setPaused(paused), [paused]);
  return {
    paused,
    setPaused,
    speed,
    setSpeed(next: number) {
      setSpeed(next);
      setPaused(false);
    },
  };
}

export type Playback = ReturnType<typeof usePlayback>;
