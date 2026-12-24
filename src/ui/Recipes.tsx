import { Check, ChevronDown, Plus } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { findWord } from '@/dictionary/dictionary';
import { recipes } from '@/dictionary/recipes';
import { cn } from '@/lib/utils';
import type { Combination } from './use-combination';
import { useStored } from './use-stored';

const sets = recipes.map(({ name, words }) => ({
  name,
  words: words.map(findWord).filter((word) => word !== undefined),
}));
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

/** Sets of words that go together. Choosing one picks its words; choosing it again takes them out. */
export function Recipes({ combination, startsOpen }: { combination: Combination; startsOpen: boolean }) {
  const [isOpen, setIsOpen] = useStored('recipes-open', startsOpen, isBoolean);
  const isPicked = (set: (typeof sets)[number]) => set.words.every(({ id }) => combination.has(id));

  function toggle(set: (typeof sets)[number]) {
    const ids = set.words.map(({ id }) => id);
    if (!isPicked(set)) return combination.add(ids);
    // Another chosen set may need some of the same words
    const needed = sets.filter((other) => other !== set && isPicked(other)).flatMap(({ words }) => words);
    combination.remove(ids.filter((id) => !needed.some((word) => word.id === id)));
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="bg-card rounded-lg border p-1.5">
      <CollapsibleTrigger
        className={cn(
          'hover:bg-muted focus-visible:ring-ring flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left text-lg font-bold outline-none focus-visible:ring-2',
          !isOpen && 'text-muted-foreground',
        )}
      >
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', !isOpen && '-rotate-90')} />
        Starter sets
        <span className="text-muted-foreground text-base font-medium">{sets.length}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5 p-1 min-[768px]:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
          {sets.map((set) => {
            const { name, words } = set;
            const picked = isPicked(set);
            const Icon = picked ? Check : Plus;
            return (
              <button
                key={name}
                aria-pressed={picked}
                title={words.map((word) => word.name).join(', ')}
                onClick={() => toggle(set)}
                className={cn(
                  'bg-background hover:ring-muted-foreground focus-visible:ring-ring flex flex-col overflow-hidden rounded-lg text-left outline-none hover:ring-3 focus-visible:ring-4',
                  picked && 'ring-primary hover:ring-primary ring-4',
                )}
              >
                <span className="flex h-14 w-full">
                  {words.slice(0, 4).map(({ id }) => (
                    <img
                      key={id}
                      src={`cards/${id}.webp`}
                      alt=""
                      loading="lazy"
                      className="h-full w-0 flex-1 object-cover"
                    />
                  ))}
                </span>
                <span className="flex w-full flex-1 items-center justify-between gap-2 px-2.5 py-1.5 leading-tight font-bold">
                  {name}
                  <Icon className="size-4 shrink-0" />
                </span>
              </button>
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
