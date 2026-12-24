import { useCallback, useMemo } from 'react';
import { findWord } from '@/dictionary/dictionary';
import { isStringList, useStored } from './use-stored';

/** The words picked to be asked for together, in the order they were added. Survives closing the page. */
export function useCombination() {
  const [ids, setIds] = useStored('combination', [], isStringList);
  // A word may have been deleted since it was picked.
  const words = useMemo(() => ids.map(findWord).filter((word) => word !== undefined), [ids]);

  // These never change, so picking a card does not redraw all the others.
  const toggle = useCallback(
    (id: string) => setIds((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id])),
    [setIds],
  );
  const add = useCallback(
    (some: string[]) => setIds((now) => [...now, ...some.filter((id) => !now.includes(id))]),
    [setIds],
  );
  const remove = useCallback(
    (some: string[]) => setIds((now) => now.filter((id) => !some.includes(id))),
    [setIds],
  );
  const clear = useCallback(() => setIds([]), [setIds]);

  return { words, has: (id: string) => ids.includes(id), toggle, add, remove, clear };
}

export type Combination = ReturnType<typeof useCombination>;
