/** Physics worked out once in advance, so a picture can still be drawn at any single moment. */

export const stepsPerSecond = 120;

export interface Recording {
  /** Positions at a moment, working out everything up to the end first if that is not done yet. */
  at(time: number): Float32Array;
  /** Works for a few milliseconds and returns true once the whole recording is ready. */
  prepare(): boolean;
}

/** Runs `step` for the given seconds, keeping the positions so any moment can be looked up. */
export function record(positions: Float32Array, seconds: number, step: (frame: number) => void): Recording {
  const frames: Float32Array[] = [];
  const last = seconds * stepsPerSecond;
  let next = 0;
  const work = (milliseconds: number) => {
    const end = performance.now() + milliseconds;
    while (next <= last && performance.now() < end) {
      // Half the steps are plenty to draw from.
      if (next % 2 === 0) frames.push(positions.slice());
      step(next++);
    }
    return next > last;
  };
  return {
    prepare: () => work(6),
    at(time) {
      work(Infinity);
      return frames[Math.max(0, Math.min(frames.length - 1, Math.round((time * stepsPerSecond) / 2)))]!;
    },
  };
}

interface Links {
  /** Point indexes in pairs, the distance to keep, and how firmly, from 0 to 1. */
  pairs: [a: number, b: number, length: number, firmness: number][];
}

/** Points joined by links, falling under gravity. `size` is 2 or 3 numbers per point. */
export function linkedPoints(
  start: number[][],
  { pairs }: Links,
  {
    gravity,
    drag = 0.999,
    rounds = 12,
    collide,
    push,
  }: {
    gravity: number;
    drag?: number;
    rounds?: number;
    /** Moves a point out of anything solid. */
    collide: (now: Float32Array, before: Float32Array, at: number, frame: number) => void;
    /** Changes speeds at the start of a step, for hits. */
    push?: (now: Float32Array, before: Float32Array, frame: number) => void;
  },
) {
  const size = start[0]!.length;
  const now = Float32Array.from(start.flat());
  const before = now.slice();
  const fall = gravity / stepsPerSecond ** 2;
  const step = (frame: number) => {
    push?.(now, before, frame);
    for (let i = 0; i < now.length; i++) {
      const speed = (now[i]! - before[i]!) * drag;
      before[i] = now[i]!;
      now[i] = now[i]! + speed + (i % size === 1 ? fall : 0);
    }
    for (let round = 0; round < rounds; round++) {
      for (const [a, b, length, firmness] of pairs) {
        let far = 0;
        for (let k = 0; k < size; k++) far += (now[a * size + k]! - now[b * size + k]!) ** 2;
        far = Math.sqrt(far) || 0.0001;
        const pull = ((far - length) / far) * 0.5 * firmness;
        for (let k = 0; k < size; k++) {
          const gap = (now[a * size + k]! - now[b * size + k]!) * pull;
          now[a * size + k]! -= gap;
          now[b * size + k]! += gap;
        }
      }
      for (let i = 0; i < now.length; i += size) collide(now, before, i, frame);
    }
  };
  return { positions: now, step };
}
