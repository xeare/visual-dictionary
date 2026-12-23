import { useCallback, useEffect, useRef, useState } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { findWord, words } from '@/dictionary/dictionary';
import { requestFor } from '@/dictionary/request';
import { search } from '@/dictionary/search';
import { Detail } from './Detail';
import { Gallery } from './Gallery';
import { Sidebar } from './Sidebar';
import { Toolbar } from './Toolbar';
import { useCategoryFilter } from './use-category-filter';
import { usePlayback } from './use-playback';
import { useZoom } from './use-zoom';

export function App() {
  const [selected, setSelected] = useState<string | undefined>(words[0]?.id);
  const [query, setQuery] = useState('');
  const filter = useCategoryFilter();
  const playback = usePlayback();
  const area = useRef<HTMLDivElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);
  const { columns, zoomTo } = useZoom(area, selected);
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: 'panes', storage: localStorage });

  const found = query.trim() ? search(words, query) : undefined;
  const word = selected ? findWord(selected) : undefined;

  const toggle = useCallback((id: string) => setSelected((current) => (current === id ? undefined : id)), []);
  const bringIntoView = (id: string) =>
    requestAnimationFrame(() =>
      area.current?.querySelector(`[data-word="${id}"]`)?.scrollIntoView({ block: 'nearest' }),
    );

  function open(id: string) {
    const target = findWord(id);
    if (!target) return;
    setQuery('');
    filter.open(target.category);
    setSelected(id);
    bringIntoView(id);
  }

  function changeQuery(next: string) {
    setQuery(next);
    const best = search(words, next)[0];
    if (best) setSelected(best.id);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isTyping = document.activeElement === searchBox.current;
      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchBox.current?.select();
      } else if (event.key === 'Escape' && isTyping) {
        setQuery('');
        searchBox.current?.blur();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex h-full">
      <Sidebar
        filter={filter}
        selected={selected}
        onSelect={(id) => (id === selected ? toggle(id) : open(id))}
      />
      <ResizablePanelGroup defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <ResizablePanel id="gallery" defaultSize="64%" minSize={340} className="flex flex-col">
          <Toolbar
            searchBox={searchBox}
            query={query}
            onQuery={changeQuery}
            onCopyFirst={() => {
              if (found?.[0]) void navigator.clipboard.writeText(requestFor(found[0], location.href));
            }}
            playback={playback}
            columns={columns}
            onColumns={zoomTo}
          />
          <Gallery
            area={area}
            found={found}
            query={query}
            filter={filter}
            columns={columns}
            selected={selected}
            onSelect={toggle}
          />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize the right pane" className="hover:bg-primary w-1.5" />
        <ResizablePanel id="detail" defaultSize="36%" minSize={300}>
          <div className="h-full overflow-y-auto">
            {word && <Detail key={word.id} word={word} onOpen={open} />}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
