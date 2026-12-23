import { memo } from 'react';
import { requestFor } from '@/dictionary/request';
import type { Word } from '@/dictionary/word';
import { cn } from '@/lib/utils';
import { CopyButton } from './CopyButton';
import { Picture } from './Picture';

/** While developing, saved images would be missing or out of date, so every card is drawn live. */
const drawsEveryCard = import.meta.env.DEV;

interface Props {
  word: Word;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

/** A picture with its word. The button that selects it covers the card; Copy sits on top of that. */
export const Card = memo(function Card({ word, isSelected, onSelect }: Props) {
  return (
    <div
      data-word={word.id}
      className={cn(
        'group @container bg-background hover:ring-muted-foreground relative overflow-hidden rounded-lg hover:ring-3',
        isSelected && 'ring-primary hover:ring-primary ring-4',
      )}
    >
      <div className="relative aspect-[4/3]">
        {!drawsEveryCard && (
          <img
            src={`cards/${word.id}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full"
          />
        )}
        {/* Transparent until it has drawn, so the saved image shows until then. */}
        {(isSelected || drawsEveryCard) && (
          <Picture word={word} plays={isSelected} asCard className="absolute inset-0 size-full" />
        )}
      </div>
      <div
        className={cn(
          'flex min-h-9 items-center px-1.5 py-1 text-xs leading-tight font-bold wrap-anywhere @min-[100px]:px-2 @min-[100px]:text-[15px] @min-[180px]:px-2.5 @min-[180px]:text-[17px]',
          isSelected && 'bg-primary text-primary-foreground',
        )}
      >
        {word.name}
      </div>
      <button
        aria-label={`${word.name}: ${word.summary}`}
        aria-pressed={isSelected}
        onClick={() => onSelect(word.id)}
        className="focus-visible:ring-ring absolute inset-0 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-inset"
      />
      <CopyButton
        size="sm"
        aria-label={`Copy ${word.name}`}
        copy={() => navigator.clipboard.writeText(requestFor(word, location.href))}
        className="absolute top-1.5 right-1.5 h-7 opacity-0 [@media(hover:none)]:hidden group-hover:opacity-100 focus-visible:opacity-100"
      >
        Copy
      </CopyButton>
    </div>
  );
});
