import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Painterly',
  summary: 'Brush strokes, soft detail',
  meaning:
    'Fine detail melts into patches of color with wobbly, brushed edges, as if someone painted the frame by hand.',
  ask: 'Make it painterly: merge fine detail into brushy patches of color with wandering edges, not a plain blur.',
  right: ['Patches of color', 'Edges that wander'],
  wrong: ['A plain blur', 'Crisp fine texture'],
  searches:
    'painting brush strokes oil watercolor watercolor soft artistic ghibli hand painted smudgy dreamy storybook',
  confusedWith: ['hand-painted-3d', 'pixel-art', 'ink-wash', 'gouache', 'pointillism'],
  order: 60,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      cardSky: [0x6fa7b8, 0xf7d58e],
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  uv += (vec2(noise(p * 26.), noise(p * 26. + 40.)) - .5) * .015;
  uv += (vec2(noise(p * 75.), noise(p * 75. + 9.)) - .5) * .0025;
  vec3 c = calm(uv, .037);
  float bristles = noise(vec2(p.x * 30. + p.y * 22., p.y * 150. - p.x * 90.));
  float loaded = noise(p * vec2(7., 11.));
  return screen(c * (.92 + .16 * bristles) * (.88 + .24 * loaded));
}`,
      },
    },
  },
});
