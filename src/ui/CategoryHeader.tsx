import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CollapsibleTrigger } from '@/components/ui/collapsible';
import type { Category } from '@/dictionary/dictionary';
import { cn } from '@/lib/utils';

interface Props {
  category: Category;
  isOpen: boolean;
  isOnly: boolean;
  onOnly: () => void;
  /** Larger, with the number of words, above the pictures. */
  large?: boolean;
}

/** The same bar on both sides, so collapsing works the same wherever you do it. */
export function CategoryHeader({ category, isOpen, isOnly, onOnly, large = false }: Props) {
  return (
    <div className="flex items-center gap-1.5">
      <CollapsibleTrigger
        className={cn(
          'hover:bg-muted focus-visible:ring-ring flex min-h-10 flex-1 items-center gap-2 rounded-md px-2 text-left leading-tight font-bold outline-none focus-visible:ring-2',
          large && 'text-lg',
          !isOpen && 'text-muted-foreground',
        )}
      >
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', !isOpen && '-rotate-90')} />
        {category.name}
        {large && (
          <span className="text-muted-foreground text-base font-medium">{category.words.length}</span>
        )}
      </CollapsibleTrigger>
      <Button
        size="sm"
        variant={isOnly ? 'default' : 'outline'}
        aria-pressed={isOnly}
        aria-label={`Show only ${category.name}`}
        onClick={onOnly}
      >
        Only
      </Button>
    </div>
  );
}
