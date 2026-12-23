import { ZoomIn, ZoomOut } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { CategoryPicker } from './CategoryPicker';
import type { CategoryFilter } from './use-category-filter';

interface Props {
  searchBox: RefObject<HTMLInputElement | null>;
  query: string;
  onQuery: (query: string) => void;
  onEnter: () => void;
  filter: CategoryFilter;
  /** Playback, where the moving picture is on the same screen. */
  children?: ReactNode;
  columns: number;
  columnChoices: readonly number[];
  onColumns: (columns: number) => void;
}

export function Toolbar({
  searchBox,
  query,
  onQuery,
  onEnter,
  filter,
  children,
  columns,
  columnChoices,
  onColumns,
}: Props) {
  const fewest = columnChoices[0]!;
  const most = columnChoices[columnChoices.length - 1]!;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 phone:px-2 phone:pt-2 px-4 pt-3.5 pb-2.5">
      <Input
        ref={searchBox}
        type="search"
        aria-label="Search"
        placeholder="Search"
        autoComplete="off"
        autoCapitalize="off"
        enterKeyHint="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onEnter();
        }}
        className="phone:portrait:basis-full h-11 min-w-48 flex-1 text-lg md:text-lg"
      />
      <CategoryPicker filter={filter} />
      {children}
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          className="phone:size-11"
          aria-label="Zoom out"
          disabled={columns === most}
          onClick={() => onColumns(columns + 1)}
        >
          <ZoomOut className="size-5" />
        </Button>
        <Slider
          aria-label="Zoom"
          className="phone:hidden w-32"
          min={fewest}
          max={most}
          value={[most + fewest - columns]}
          onValueChange={([value]) => {
            if (value) onColumns(most + fewest - value);
          }}
        />
        <Button
          variant="ghost"
          size="icon"
          className="phone:size-11"
          aria-label="Zoom in"
          disabled={columns === fewest}
          onClick={() => onColumns(columns - 1)}
        >
          <ZoomIn className="size-5" />
        </Button>
      </div>
    </div>
  );
}
