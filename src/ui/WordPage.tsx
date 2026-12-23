import { ArrowLeft } from 'lucide-react';
import { useCallback, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  onClose: () => void;
  /** Stay in reach above the word while it scrolls. */
  controls: ReactNode;
  children: ReactNode;
}

/** On a phone, one word over the whole screen. */
export function WordPage({ onClose, controls, children }: Props) {
  // Starts reading and scrolling from here, not from the card that was tapped.
  const takeFocus = useCallback((page: HTMLDivElement | null) => page?.focus({ preventScroll: true }), []);
  return (
    <div
      ref={takeFocus}
      tabIndex={-1}
      data-testid="word-page"
      className="bg-background fixed inset-0 z-20 overflow-y-auto overscroll-contain outline-none"
    >
      <div className="bg-background sticky top-0 z-10 flex items-center gap-2 border-b px-3 py-2">
        <Button variant="ghost" aria-label="Back to all pictures" className="size-11" onClick={onClose}>
          <ArrowLeft className="size-6" />
        </Button>
        <div className="flex min-w-0 flex-1 justify-end gap-2">{controls}</div>
      </div>
      {children}
    </div>
  );
}
