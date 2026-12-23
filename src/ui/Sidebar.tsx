import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { categories } from '@/dictionary/dictionary';
import { cn } from '@/lib/utils';
import { CategoryHeader } from './CategoryHeader';
import type { CategoryFilter } from './use-category-filter';

interface Props {
  filter: CategoryFilter;
  selected: string | undefined;
  onSelect: (id: string) => void;
}

export function Sidebar({ filter, selected, onSelect }: Props) {
  return (
    <nav
      aria-label="Words"
      className="bg-card w-60 shrink-0 overflow-y-auto border-r p-3 max-[1180px]:hidden"
    >
      <h1 className="px-2 pt-1 pb-3 text-lg font-extrabold">Visual dictionary</h1>
      {categories.map((category) => (
        <Collapsible
          key={category.id}
          open={filter.isOpen(category.id)}
          onOpenChange={() => filter.toggle(category.id)}
          className="border-t py-1"
        >
          <CategoryHeader
            category={category}
            isOpen={filter.isOpen(category.id)}
            isOnly={filter.isOnly(category.id)}
            onOnly={() => filter.only(category.id)}
          />
          <CollapsibleContent>
            {category.words.map(({ id, name }) => (
              <button
                key={id}
                aria-pressed={id === selected}
                onClick={() => onSelect(id)}
                className={cn(
                  'hover:bg-muted focus-visible:ring-ring block min-h-8.5 w-full rounded-md py-1 pr-2 pl-8 text-left font-medium outline-none focus-visible:ring-2',
                  id === selected && 'bg-primary text-primary-foreground hover:bg-primary',
                )}
              >
                {name}
              </button>
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}
      {!filter.isEverythingOpen && (
        <Button variant="outline" className="mt-3 w-full" onClick={filter.openEverything}>
          Show everything
        </Button>
      )}
    </nav>
  );
}
