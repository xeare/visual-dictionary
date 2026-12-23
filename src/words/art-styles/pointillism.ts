import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pointillism',
  summary: 'Painted from dots of pure color',
  meaning:
    'The painting is made entirely of small dots of bright, unmixed paint. Up close you see blue next to orange next to yellow; from farther away your eye blends them into one color.',
  ask: 'Use pointillism: build everything from small, similar round dabs of pure color, placing contrasting hues side by side, such as orange among blue in shadows. No outlines, blended strokes or regular dot grid.',
  right: [
    'Dots of clearly different colors mixed in every area',
    'Shadows made of blue and violet dots, not black',
    'Colors that blend when you step back',
  ],
  wrong: [
    'Dots in a neat grid that change size (that is halftone)',
    'All dots in an area the same color',
    'Long visible brush strokes (that is painterly or impasto)',
  ],
  searches:
    'seurat signac dots dabs dotted painting impressionist speckled stippled stipple confetti divisionism park sunday tiny points optical mixing',
  confusedWith: ['halftone', 'painterly', 'dithering', 'mosaic'],
  order: 68,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x6fb6e8, 0xffe9b8],
      sunFrom: [4.8, 4.4, 4],
      sunColor: 0xffeec4,
      sun: 3.8,
      ambient: 1.1,
      ground: 1.15,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec3 paint = vec3(.93, .89, .79);
  // Five coats of dabs, each on its own turned and jittered grid
  for (int coat = 0; coat < 5; coat++) {
    float k = float(coat), turn_ = .5 + k * 1.1;
    mat2 spin = mat2(cos(turn_), -sin(turn_), sin(turn_), cos(turn_));
    float many = 62. + k * 7.;
    vec2 g = spin * p * many + k * 13.7, home = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = home + vec2(i, j);
      vec2 mid = id + .5 + (vec2(hash(id + k), hash(id + k + 37.)) - .5) * .8;
      float size = .4 + .16 * hash(id + 71.);
      float d = length(g - mid);
      if (d > size) continue;
      vec2 at = (mid - k * 13.7) / many * spin;
      vec3 c = screen(scene(clamp(at / vec2(aspect, 1.), .002, .998)));
      float gray = dot(c, vec3(.3, .59, .11)), pick = hash(id + 19. + k * 3.);
      c = mix(vec3(gray), c, 1.75);
      // Nudge every dab toward one pure paint; dark places get blue and violet
      vec3 pure = pick < .2 ? vec3(.1, .3, .95) : pick < .4 ? vec3(1., .5, .1) : pick < .6 ? vec3(1., .87, .2) : pick < .8 ? vec3(.88, .16, .42) : vec3(.12, .68, .5);
      c = mix(c + .04, pure, .13 + .3 * hash(id + 53.) * step(.38, hash(id + 91.)));
      c = mix(c, vec3(.2, .16, .62) + .2 * pure, .48 * smoothstep(.42, .08, gray));
      c *= .92 + .2 * (g.y - mid.y);
      paint = mix(paint, clamp(c, 0., 1.), smoothstep(size, size - .12, d));
    }
  }
  return paint;
}`,
      },
    },
    camera: { from: [1.6, 1.7, 7.8], at: [-0.5, 1.45, 0], height: 3, width: 3.9 },
  },
});
