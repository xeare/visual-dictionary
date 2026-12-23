import type { Word } from '../dictionary/word';
import { drawMotion } from './pen';
import { createStage } from './stage';

type Stage = ReturnType<typeof createStage>;
let stage: Stage | 'unavailable' | undefined;

function sharedStage(): Stage | undefined {
  if (stage === undefined) {
    try {
      stage = createStage();
    } catch (error) {
      console.error('3D graphics are unavailable, so scene pictures stay blank.', error);
      stage = 'unavailable';
    }
  }
  return stage === 'unavailable' ? undefined : stage;
}

/** Largest canvas a picture can fill. */
export const maxPicture = { width: 2048, height: 1400 };

interface Moment {
  time: number;
  on?: boolean;
  asCard?: boolean;
  /** Skip drawing rather than wait for a picture that is still being prepared. */
  patient?: boolean;
}

/**
 * Fills the canvas with a word's picture at one moment, with or without the thing the word names.
 * Returns false if it was skipped, in which case ask again shortly.
 */
export function drawPicture(
  canvas: HTMLCanvasElement,
  { picture }: Pick<Word, 'picture'>,
  { time, on = true, asCard = false, patient = false }: Moment,
): boolean {
  if (picture.kind === 'motion') {
    if (patient && picture.prepare && !picture.prepare()) return false;
    drawMotion(canvas, picture, time, on);
    return true;
  }
  const stage = sharedStage();
  if (!stage) return true;
  if (picture.kind === 'painted') return stage.paint(canvas, picture, { time, on, patient });
  stage.draw(canvas, picture, { time, on, asCard });
  return true;
}
