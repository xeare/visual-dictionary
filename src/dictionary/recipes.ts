/** A set of words that go well together. */
export interface Recipe {
  name: string;
  /** Ids, the most important first: an agent follows the earlier one where two disagree. */
  words: string[];
}

export const recipes: Recipe[] = [
  {
    name: 'Cozy farm game',
    words: ['hand-painted-3d', 'golden-hour', 'pastel-palette', 'wind-sway', 'squash-and-stretch'],
  },
  {
    name: 'Gritty horror',
    words: ['low-key-lighting', 'light-flicker', 'volumetric-fog', 'film-grain', 'desaturation'],
  },
  {
    name: '90s arcade',
    words: ['pixel-art', 'limited-palette', 'parallax-scrolling', 'scanlines', 'hit-flash'],
  },
  { name: 'Anime action', words: ['cel-shading', 'speed-lines', 'smear-frame', 'impact-frame', 'hit-stop'] },
  {
    name: 'Neon city night',
    words: ['cyberpunk', 'two-color-lighting', 'bloom', 'rain', 'puddles'],
  },
  {
    name: 'Epic fantasy vista',
    words: ['aerial-perspective', 'volumetric-clouds', 'god-rays', 'scale-reference', 'depth-layering'],
  },
  { name: 'Storybook', words: ['watercolor', 'wonky-shapes', 'pastel-palette', 'vignette', 'on-twos'] },
  { name: 'Early 3D console', words: ['ps1-style', 'low-poly', 'distance-fog', 'dithering'] },
  { name: 'Detective film', words: ['film-noir', 'gobo', 'hard-shadows', 'tilted-camera', 'rain'] },
  {
    name: 'Snappy platformer',
    words: ['coyote-time', 'input-buffering', 'fall-gravity', 'squash-and-stretch', 'dust-puff'],
  },
  {
    name: 'Heavy melee combat',
    words: ['anticipation', 'hit-stop', 'hit-spark', 'screen-shake', 'delayed-health-bar'],
  },
  { name: 'Stealth game', words: ['vision-cone', 'patrol-path', 'alert-icon', 'pools-of-light', 'minimap'] },
];
