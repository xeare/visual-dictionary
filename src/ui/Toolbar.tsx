import { Pause, Play, ZoomIn, ZoomOut } from 'lucide-react';
import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { speeds, type Playback } from './use-playback';
import { columnChoices } from './use-zoom';

interface Props {
  searchBox: RefObject<HTMLInputElement | null>;
  query: string;
  onQuery: (query: string) => void;
  onCopyFirst: () => void;
  playback: Playback;
  columns: number;
  onColumns: (columns: number) => void;
}

const choice =
  'data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-11 px-3 text-base font-semibold';

export function Toolbar({ searchBox, query, onQuery, onCopyFirst, playback, columns, onColumns }: Props) {
  const fewest = columnChoices[0];
  const most = columnChoices[columnChoices.length - 1]!;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-3.5 pb-2.5">
      <Input
        ref={searchBox}
        type="search"
        aria-label="Search"
        placeholder="Search"
        autoComplete="off"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onCopyFirst();
        }}
        className="h-11 min-w-48 flex-1 text-lg md:text-lg"
      />
      <Button
        variant="outline"
        className="h-11 w-24 text-base font-semibold"
        onClick={() => playback.setPaused(!playback.paused)}
      >
        {playback.paused ? <Play /> : <Pause />}
        {playback.paused ? 'Play' : 'Pause'}
      </Button>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Speed"
        value={String(playback.speed)}
        onValueChange={(speed) => {
          if (speed) playback.setSpeed(Number(speed));
        }}
      >
        {speeds.map((speed) => (
          <ToggleGroupItem key={speed} value={String(speed)} className={choice}>
            {speed}x
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          disabled={columns === most}
          onClick={() => onColumns(columns + 1)}
        >
          <ZoomOut className="size-5" />
        </Button>
        <Slider
          aria-label="Zoom"
          className="w-32"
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
