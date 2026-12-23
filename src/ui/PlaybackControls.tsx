import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { speeds, type Playback } from './use-playback';

export function PlaybackControls({ playback }: { playback: Playback }) {
  const action = playback.paused ? 'Play' : 'Pause';
  return (
    <>
      <Button
        variant="outline"
        aria-label={action}
        className="phone:w-11 h-11 w-24 text-base font-semibold"
        onClick={() => playback.setPaused(!playback.paused)}
      >
        {playback.paused ? <Play /> : <Pause />}
        <span className="phone:hidden">{action}</span>
      </Button>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Speed"
        value={String(playback.speed)}
        onValueChange={(speed) => {
          if (speed) playback.setSpeed(Number(speed));
        }}
        className="phone:min-w-0 phone:max-w-72 phone:flex-1"
      >
        {speeds.map((speed) => (
          <ToggleGroupItem
            key={speed}
            value={String(speed)}
            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground phone:flex-1 phone:px-0 phone:text-sm h-11 px-3 text-base font-semibold"
          >
            {speed}x
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </>
  );
}
