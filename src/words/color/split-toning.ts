import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Split toning',
  summary: 'Different tints for shadows and highlights',
  meaning:
    'Tints the dark shadows toward one color and the bright highlights toward a contrasting color, while leaving the middle tones natural. Unlike shifting the whole light warmer or cooler, the two colors split strictly by brightness.',
  ask: 'Apply split toning: tint shadows below 35 percent brightness toward cool violet-blue and highlights above 65 percent toward warm gold, keeping midtones neutral rather than shifting the whole frame one color.',
  right: [
    'Dark shadows pick up one cool tint while bright highlights pick up a warm one',
    'Middle tones keep their natural colors instead of washing out',
  ],
  wrong: [
    'One flat warm or cool wash over everything (that is color temperature)',
    'Original midtone colors erased into a two-color gradient (that is duotone)',
    'Highlights clipped flat white instead of tinted softly (needs tone mapping)',
  ],
  searches:
    'shadows highlights tint teal orange violet gold grading cinematic mood balance two tone darkroom film look indigo peach',
  confusedWith: ['color-temperature', 'tone-mapping'],
  order: 22,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0xb4bac4, 0xf2f0eb],
      fog: [22, 58],
      sunFrom: [5.5, 4.2, 2.2],
      sunColor: 0xffffff,
      sun: 3.0,
      ambientColor: 0xd8dce2,
      ambient: 0.42,
      ground: 0.95,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float lum = dot(c, vec3(.299, .587, .114));
  // Strictly split by brightness: cool violet-indigo in shadows, warm golden-peach in highlights, midtones untouched
  float shadowW = pow(1. - smoothstep(.05, .48, lum), 1.35);
  float highW = pow(smoothstep(.48, .9, lum), 1.2);
  vec3 shadowCol = vec3(.173, .141, .455);
  vec3 shadowed = mix(c, shadowCol * (.52 + 1.15 * lum) + c * vec3(.45, .5, 1.15) * .45, shadowW * .86);
  vec3 split = shadowed * mix(vec3(1.), vec3(1.12, .83, .51), highW * .94);
  return clamp(split, 0., 1.);
}
`,
      },
    },
    camera: { from: [-2.4, 1.7, 5.6], at: [0.1, 1.15, 0], height: 2.5, width: 3.3 },
  },
});
