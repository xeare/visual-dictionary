import { useLayoutEffect, type RefObject } from 'react';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { categories } from '@/dictionary/dictionary';
import type { Word } from '@/dictionary/word';
import { Card } from './Card';
import { CategoryHeader } from './CategoryHeader';
import { Recipes } from './Recipes';
import type { CategoryFilter } from './use-category-filter';
import type { Combination } from './use-combination';

interface Props {
  area: RefObject<HTMLDivElement | null>;
  /** Search results, or undefined to browse by category. */
  found: Word[] | undefined;
  query: string;
  filter: CategoryFilter;
  columns: number;
  selected: string | undefined;
  onSelect: (id: string) => void;
  combination: Combination;
  recipesStartOpen: boolean;
}

export function Gallery({
  area,
  found,
  query,
  filter,
  columns,
  selected,
  onSelect,
  combination,
  recipesStartOpen,
}: Props) {
  // Closing the others can leave the only open one far down the list.
  const only = categories.find(({ id }) => filter.isOnly(id))?.id;
  useLayoutEffect(() => {
    const gallery = area.current;
    const section = only && gallery?.querySelector<HTMLElement>(`[data-category="${only}"]`);
    if (!gallery || !section) return;
    gallery.scrollTop += section.getBoundingClientRect().top - gallery.getBoundingClientRect().top;
  }, [only, area]);

  const grid = (words: Word[]) => (
    <div className="grid gap-2.5 p-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {words.map((word) => (
        <Card
          key={word.id}
          word={word}
          isSelected={word.id === selected}
          onSelect={onSelect}
          isPicked={combination.has(word.id)}
          onPick={combination.toggle}
        />
      ))}
    </div>
  );

  return (
    <div
      ref={area}
      tabIndex={-1}
      data-testid="gallery"
      className="min-h-0 flex-1 space-y-2 phone:px-2 overflow-y-auto px-4 pb-4 outline-none [overflow-anchor:none]"
    >
      {!found && !only && <Recipes combination={combination} startsOpen={recipesStartOpen} />}
      {found ? (
        <section className="bg-card rounded-lg border p-1.5">
          <h2 className="px-2 py-2 text-lg font-bold">
            {found.length ? `Closest to "${query.trim()}"` : `Nothing matches "${query.trim()}"`}
          </h2>
          {grid(found)}
        </section>
      ) : (
        categories.map((category) => (
          <Collapsible
            key={category.id}
            data-category={category.id}
            open={filter.isOpen(category.id)}
            onOpenChange={() => filter.toggle(category.id)}
            className="bg-card rounded-lg border p-1.5"
          >
            <CategoryHeader
              category={category}
              isOpen={filter.isOpen(category.id)}
              isOnly={filter.isOnly(category.id)}
              onOnly={() => filter.only(category.id)}
              large
            />
            <CollapsibleContent>{grid(category.words)}</CollapsibleContent>
          </Collapsible>
        ))
      )}
    </div>
  );
}
