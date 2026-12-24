import { X } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { combinedRequest } from '@/dictionary/request';
import { CopyButton } from './CopyButton';
import type { Combination } from './use-combination';

interface Props {
  combination: Combination;
  onOpen: (id: string) => void;
  /** Takes the keyboard focus when the tray empties and disappears. */
  gallery: RefObject<HTMLElement | null>;
}

/** The words picked so far, and the button that copies them as one request. */
export function Tray({ combination: { words, toggle, clear }, onOpen, gallery }: Props) {
  const tray = useRef<HTMLElement>(null);
  // The button just pressed is about to disappear, and the focus with it.
  const keepFocus = (left: number) => (left ? tray : gallery).current?.focus({ preventScroll: true });
  if (!words.length) return null;
  return (
    <section
      ref={tray}
      tabIndex={-1}
      aria-label="Picked words"
      className="bg-card phone:px-2 flex shrink-0 flex-wrap items-center gap-2 border-t outline-none px-4 py-2.5"
    >
      <ul className="phone:max-h-24 flex max-h-32 min-w-0 flex-1 basis-60 flex-wrap gap-1.5 overflow-y-auto">
        {words.map(({ id, name }) => (
          <li key={id} className="bg-background flex max-w-full items-center rounded-md border">
            <button
              onClick={() => onOpen(id)}
              className="focus-visible:ring-ring flex min-w-0 items-center gap-2 rounded-md text-left font-semibold outline-none focus-visible:ring-2"
            >
              <img
                src={`cards/${id}.webp`}
                alt=""
                className="phone:hidden h-10 w-13 shrink-0 rounded-l-md object-cover"
              />
              <span className="phone:pl-2.5 truncate">{name}</span>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="phone:size-11"
              aria-label={`Remove ${name}`}
              onClick={() => {
                keepFocus(words.length - 1);
                toggle(id);
              }}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
      <div className="phone:portrait:w-full flex gap-2">
        <CopyButton
          size="lg"
          className="h-11 flex-1 text-base font-bold"
          copy={() => navigator.clipboard.writeText(combinedRequest(words, location.href))}
        >
          {words.length > 1 ? `Copy all ${words.length}` : 'Copy 1'}
        </CopyButton>
        <Button
          size="lg"
          variant="outline"
          className="h-11 text-base font-semibold"
          onClick={() => {
            keepFocus(0);
            clear();
          }}
        >
          Clear
        </Button>
      </div>
    </section>
  );
}
