import { useEffect, useRef, useState } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { findWord, words } from '@/dictionary/dictionary';
import { requestFor } from '@/dictionary/request';
import { search } from '@/dictionary/search';
import { Detail } from './Detail';
import { Gallery } from './Gallery';
import { PlaybackControls } from './PlaybackControls';
import { Sidebar } from './Sidebar';
import { Toolbar } from './Toolbar';
import { Tray } from './Tray';
import { useCategoryFilter } from './use-category-filter';
import { useCombination } from './use-combination';
import { usePhone } from './use-phone';
import { usePlayback } from './use-playback';
import { useSelection } from './use-selection';
import { useZoom } from './use-zoom';
import { WordPage } from './WordPage';

export function App() {
  const phone = usePhone();
  const { selected, select, toggle } = useSelection(phone);
  const [query, setQuery] = useState('');
  const filter = useCategoryFilter();
  const combination = useCombination();
  const playback = usePlayback();
  const area = useRef<HTMLDivElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);
  const { columns, choices, zoomTo } = useZoom(area, selected, phone);
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: 'panes', storage: localStorage });

  const found = query.trim() ? search(words, query) : undefined;
  const word = selected ? findWord(selected) : undefined;

  const bringIntoView = (id: string) =>
    requestAnimationFrame(() =>
      area.current?.querySelector(`[data-word="${id}"]`)?.scrollIntoView({ block: 'nearest' }),
    );

  function open(id: string) {
    const target = findWord(id);
    if (!target) return;
    // The gallery is out of sight, so leave it as it was for the way back.
    if (phone) return select(id);
    setQuery('');
    filter.open(target.category);
    select(id);
    bringIntoView(id);
  }

  function changeQuery(next: string) {
    setQuery(next);
    // Opening a word would cover the results.
    if (phone) return;
    const best = search(words, next)[0];
    if (best) select(best.id);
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

  function onSearchEnter() {
    if (phone) searchBox.current?.blur();
    else if (found?.[0]) void navigator.clipboard.writeText(requestFor(found[0], location.href));
  }

  const controls = <PlaybackControls playback={playback} />;
  const detail = word && (
    <Detail
      key={word.id}
      word={word}
      onOpen={open}
      isPicked={combination.has(word.id)}
      onPick={combination.toggle}
    />
  );

  return (
    <div data-phone={phone || undefined} className="h-full">
      <div className="flex h-full" inert={phone && !!word}>
        {!phone && (
          <Sidebar
            filter={filter}
            selected={selected}
            onSelect={(id) => (id === selected ? toggle(id) : open(id))}
          />
        )}
        <ResizablePanelGroup
          defaultLayout={phone ? undefined : defaultLayout}
          onLayoutChanged={phone ? undefined : onLayoutChanged}
        >
          <ResizablePanel
            id="gallery"
            defaultSize={phone ? '100%' : '64%'}
            minSize={phone ? 0 : 340}
            className="flex flex-col"
          >
            <Toolbar
              searchBox={searchBox}
              query={query}
              onQuery={changeQuery}
              onEnter={onSearchEnter}
              filter={filter}
              columns={columns}
              columnChoices={choices}
              onColumns={zoomTo}
            >
              {!phone && controls}
            </Toolbar>
            <Gallery
              area={area}
              found={found}
              query={query}
              filter={filter}
              columns={columns}
              // On a phone the word's own page plays the picture, so the card behind it need not.
              selected={phone ? undefined : selected}
              onSelect={toggle}
              combination={combination}
              recipesStartOpen={!phone}
            />
            <Tray combination={combination} onOpen={open} gallery={area} />
          </ResizablePanel>
          {!phone && (
            <>
              <ResizableHandle
                withHandle
                aria-label="Resize the right pane"
                className="hover:bg-primary w-1.5"
              />
              <ResizablePanel id="detail" defaultSize="36%" minSize={300}>
                <div className="h-full overflow-y-auto">{detail}</div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
      {phone && word && (
        <WordPage key={word.id} onClose={() => select(undefined)} controls={controls}>
          {detail}
        </WordPage>
      )}
    </div>
  );
}
