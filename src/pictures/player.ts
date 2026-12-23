import { maxPicture } from './draw';

interface Screen {
  canvas: HTMLCanvasElement;
  /** Returns false when the picture is not ready yet. */
  draw: (canvas: HTMLCanvasElement, time: number) => boolean;
  still: number;
  plays: boolean;
  /** Has moved with the clock since it started playing. Until then it shows its still moment. */
  started: boolean;
  visible: boolean;
  stale: boolean;
}

export interface Player {
  /** Keeps a canvas drawn until the returned handle is removed. */
  show(
    canvas: HTMLCanvasElement,
    draw: Screen['draw'],
    still: number,
  ): { setPlays(plays: boolean): void; remove(): void };
  setSpeed(speed: number): void;
  setPaused(paused: boolean): void;
}

/**
 * The one drawing loop. Playing pictures share a clock, so any two can be compared. The rest are
 * drawn once at their still moment and again only when their size changes. Pictures that are off
 * screen cost nothing, and resolution drops when the computer cannot keep up.
 */
export function createPlayer(): Player {
  const screens = new Map<Element, Screen>();
  let time = 0;
  let speed = 1;
  let paused = false;
  let sharpness = 1;
  let frameTime = 16;
  let framesSinceChange = 0;
  let last = 0;

  /** What plays has changed, so past slowness says nothing about what comes next. */
  function sharpenAgain() {
    sharpness = 1;
    frameTime = 16;
    framesSinceChange = 0;
  }

  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const screen = screens.get(target);
        if (screen) screen.visible = isIntersecting;
      }
    },
    { rootMargin: '80px' },
  );
  const sized = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const screen = screens.get(target);
      if (screen) screen.stale = true;
    }
  });

  /** Only moving pictures give up sharpness when the computer cannot keep up. */
  function fit(canvas: HTMLCanvasElement, moving: boolean) {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return false;
    const wanted = Math.min(devicePixelRatio, 1.5) * (moving ? sharpness : 1);
    const scale = Math.min(wanted, maxPicture.width / clientWidth, maxPicture.height / clientHeight);
    const width = Math.max(16, Math.round(clientWidth * scale));
    const height = Math.max(16, Math.round(clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    return true;
  }

  function frame(now: number) {
    // Asked for first, so one failing picture cannot stop the rest.
    requestAnimationFrame(frame);
    const gap = Math.min(100, now - last);
    last = now;
    if (!paused) time += (Math.min(50, gap) / 1000) * speed;
    let playing = 0;
    const started = performance.now();
    let stillsDone = false;
    for (const screen of screens.values()) {
      if (!screen.visible) continue;
      const moving = screen.plays && !paused;
      if (!moving && (!screen.stale || stillsDone)) continue;
      if (moving) playing++;
      if (!fit(screen.canvas, moving)) continue;
      if (moving) screen.started = true;
      const drawn = attempt(screen, screen.plays && screen.started ? time : screen.still);
      screen.stale = !drawn;
      // Stills share a few milliseconds per frame, so opening the page or zooming never freezes it.
      if (!moving && drawn && performance.now() - started > 8) stillsDone = true;
    }
    if (playing) adapt(gap);
  }

  /** Draws once. A picture that fails is reported and left alone, not tried again every frame. */
  function attempt(screen: Screen, at: number): boolean {
    try {
      return screen.draw(screen.canvas, at);
    } catch (error) {
      console.error('A picture could not be drawn.', error);
      return true;
    }
  }

  function adapt(gap: number) {
    frameTime = frameTime * 0.95 + gap * 0.05;
    if (++framesSinceChange < 120) return;
    if (frameTime > 30 && sharpness > 0.5) {
      sharpness *= 0.8;
      framesSinceChange = 0;
    } else if (frameTime < 20 && sharpness < 1 && framesSinceChange > 600) {
      // Smooth for a while: whatever was slow may be over.
      sharpness = Math.min(1, sharpness / 0.8);
      framesSinceChange = 0;
    }
  }

  requestAnimationFrame(frame);

  return {
    show(canvas, draw, still) {
      const screen: Screen = {
        canvas,
        draw,
        still,
        plays: false,
        started: false,
        visible: false,
        stale: true,
      };
      screens.set(canvas, screen);
      seen.observe(canvas);
      sized.observe(canvas);
      return {
        setPlays(plays) {
          if (screen.plays === plays) return;
          screen.plays = plays;
          screen.started = false;
          screen.stale = true;
          sharpenAgain();
        },
        remove() {
          seen.unobserve(canvas);
          sized.unobserve(canvas);
          screens.delete(canvas);
        },
      };
    },
    setSpeed(next) {
      speed = next;
    },
    setPaused(next) {
      paused = next;
      // Moving pictures may have been drawn small; a frozen one should be crisp.
      if (paused) for (const screen of screens.values()) if (screen.plays) screen.stale = true;
    },
  };
}
