import { useEffect, useRef } from 'react';
import type { Word } from '@/dictionary/word';
import { cn } from '@/lib/utils';
import { drawPicture } from '@/pictures/draw';
import { createPlayer, type Player } from '@/pictures/player';

/** Shared by every picture on the page, so they run on one clock. */
export const player: Player = createPlayer();

interface Props {
  word: Word;
  plays: boolean;
  on?: boolean;
  asCard?: boolean;
  className?: string;
}

export function Picture({ word, plays, on = true, asCard = false, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef<ReturnType<Player['show']>>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const handle = player.show(
      canvas.current,
      (target, time) => drawPicture(target, word, { time, on, asCard, patient: true }),
      word.picture.still,
    );
    shown.current = handle;
    return () => handle.remove();
  }, [word, on, asCard]);

  useEffect(() => shown.current?.setPlays(plays), [plays, word, on, asCard]);

  return <canvas ref={canvas} aria-hidden className={cn('block', className)} />;
}
