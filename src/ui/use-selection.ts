import { useCallback, useEffect, useRef, useState } from 'react';
import { findWord, words } from '@/dictionary/dictionary';

const inAddress = () => findWord(location.hash.slice(1))?.id;
const withoutWord = () => location.pathname + location.search;

/** How many words were opened since the gallery, so closing can go straight back to it. */
const depth = () => (history.state as { depth?: number } | null)?.depth ?? 0;

/**
 * The selected word. An address ending in #bloom opens Bloom. On a phone a word covers the gallery,
 * so there it is a page of its own: it has that address, and the phone's Back leaves it.
 */
export function useSelection(phone: boolean) {
  const [selected, setSelected] = useState(() => inAddress() ?? (phone ? undefined : words[0]?.id));

  useEffect(() => {
    const onMove = () => setSelected(inAddress());
    addEventListener('popstate', onMove);
    return () => removeEventListener('popstate', onMove);
  }, []);

  const select = useCallback(
    (id: string | undefined) => {
      if (phone && id) {
        history.pushState({ depth: depth() + 1 }, '', `#${id}`);
      } else if (phone && depth()) {
        history.go(-depth());
        return;
      } else if (location.hash) {
        history.replaceState(null, '', withoutWord());
      }
      setSelected(id);
    },
    [phone],
  );

  // Never changes while browsing, so selecting a card does not redraw all the others.
  const latest = useRef(selected);
  useEffect(() => {
    latest.current = selected;
  });
  const toggle = useCallback((id: string) => select(id === latest.current ? undefined : id), [select]);

  return { selected, select, toggle };
}
