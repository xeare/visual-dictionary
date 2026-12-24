/** Pixels as a canvas gives them: red, green, blue and opacity, 0 to 255 each. */
export interface Pixels {
  data: ArrayLike<number>;
  width: number;
  height: number;
}

/**
 * Whether two drawings differ by no more than two browsers do when they draw the same thing.
 *
 * Measured on 458 images: a different browser moves the average of any 16 by 16 pixels by up to 23
 * (around letters), and all pixels by up to 2.5 on average. Losing film grain moves them by about 4.
 * Smaller changes than that do pass as the same, such as faint color banding.
 *
 * Runs inside the page as text, so it cannot use anything defined outside it.
 */
export function looksTheSame(a: Pixels, b: Pixels): boolean {
  const [size, mostInOneSpot, mostOverall] = [16, 25, 3];
  if (a.width !== b.width || a.height !== b.height) return false;
  let overall = 0;
  for (let top = 0; top < a.height; top += size)
    for (let left = 0; left < a.width; left += size) {
      const [bottom, right] = [Math.min(top + size, a.height), Math.min(left + size, a.width)];
      for (let channel = 0; channel < 3; channel++) {
        let spot = 0;
        for (let y = top; y < bottom; y++)
          for (let x = left; x < right; x++) {
            const i = (y * a.width + x) * 4 + channel;
            const gap = a.data[i]! - b.data[i]!;
            spot += gap;
            overall += Math.abs(gap);
          }
        if (Math.abs(spot) > mostInOneSpot * (bottom - top) * (right - left)) return false;
      }
    }
  return overall <= mostOverall * a.width * a.height * 3;
}
