import { useSyncExternalStore } from 'react';

/** Too little room for pictures and details side by side: a narrow window, or a phone on its side. */
const media = matchMedia('(max-width: 767px), (max-height: 500px) and (pointer: coarse)');

function subscribe(onChange: () => void) {
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** The only place that decides who gets the phone layout. Styles follow it with the `phone:` variant. */
export const usePhone = () => useSyncExternalStore(subscribe, () => media.matches);
