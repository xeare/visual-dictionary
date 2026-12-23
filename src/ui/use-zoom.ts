import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { isOneOf, useStored } from './use-stored';

const columnChoices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const phoneColumnChoices = [1, 2, 3, 4] as const;

/**
 * Zoom for a scrolling grid, counted in columns. Whatever you were looking at stays put: the card
 * under the pointer for Ctrl + scroll, otherwise the selected card, otherwise the first one in view.
 */
export function useZoom(
  scroller: RefObject<HTMLElement | null>,
  selected: string | undefined,
  phone: boolean,
) {
  const wide = useStored<number>('columns', 5, isOneOf<number>(columnChoices));
  const narrow = useStored<number>('phone-columns', 2, isOneOf<number>(phoneColumnChoices));
  const [columns, setColumns] = phone ? narrow : wide;
  const choices = phone ? phoneColumnChoices : columnChoices;
  const anchor = useRef<{ card: Element; top: number }>(null);
  // Scrolling can ask for the next step before the last one is on screen.
  const requested = useRef(columns);

  function zoomTo(next: number, under?: Element | null) {
    const area = scroller.current;
    const wanted = Math.min(choices.length, Math.max(1, next));
    if (!area || wanted === requested.current) return;
    requested.current = wanted;
    const bounds = area.getBoundingClientRect();
    const isInView = (card: Element | null | undefined): card is Element => {
      const box = card?.getBoundingClientRect();
      return !!box && box.bottom > bounds.top && box.top < bounds.bottom;
    };
    const cards = [...area.querySelectorAll('[data-word]')];
    const candidates = [under, selected && area.querySelector(`[data-word="${selected}"]`), ...cards];
    const card = candidates.find((item): item is Element => item instanceof Element && isInView(item));
    anchor.current = card ? { card, top: card.getBoundingClientRect().top } : null;
    setColumns(wanted);
  }

  useLayoutEffect(() => {
    requested.current = columns;
    const kept = anchor.current;
    anchor.current = null;
    if (!kept || !scroller.current) return;
    scroller.current.scrollTop += kept.card.getBoundingClientRect().top - kept.top;
    kept.card.scrollIntoView({ block: 'nearest' });
  }, [columns, scroller]);

  // React's wheel handler cannot stop the browser from zooming the whole page.
  const latest = useRef(zoomTo);
  useEffect(() => {
    latest.current = zoomTo;
  });
  useEffect(() => {
    const area = scroller.current;
    if (!area) return;
    let turned = 0;
    // Cards shuffle sideways with every step, so zooming holds on to the card it started over
    // until the pointer moves.
    let held: { card: Element | null; x: number; y: number } | null = null;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      if (held?.x !== event.clientX || held.y !== event.clientY) {
        const card = event.target instanceof Element ? event.target.closest('[data-word]') : null;
        held = { card, x: event.clientX, y: event.clientY };
        turned = 0;
      }
      turned += event.deltaY;
      if (Math.abs(turned) < 40) return;
      latest.current(requested.current + Math.sign(turned), held.card);
      turned = 0;
    };
    area.addEventListener('wheel', onWheel, { passive: false });
    return () => area.removeEventListener('wheel', onWheel);
  }, [scroller]);

  return { columns, choices, zoomTo };
}
