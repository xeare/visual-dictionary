import { defineWord } from '../../dictionary/word';
import { cobbles } from '../../pictures/ground';

export default defineWord({
  name: 'Material blending',
  summary: 'Two surfaces grow into each other',
  meaning:
    'Where two ground textures meet, one fades into the other by filling the low gaps first. Grass creeps between stones instead of stopping at a straight line.',
  ask: 'Blend the two materials by height: let the lower one fill the gaps of the other first, so the border looks grown, not cut.',
  right: ['Grass fills the gaps between stones first', 'No straight line anywhere'],
  wrong: ['A hard edge between textures', 'A see-through fade where both show at once'],
  searches:
    'terrain ground grass path transition edge seam border mix two textures dirt height blend vertex paint sharp line blending',
  confusedWith: [
    'moss',
    'tiling',
    'texture-stretching',
    'biome-blending',
    'cobblestone',
    'triplanar-mapping',
    'vertex-colors',
  ],
  order: 170,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${cobbles}
vec3 picture(vec2 p) {
  vec2 q = p * vec2(2.6, 2.9) + 20.;
  vec2 stone = cobble(q);
  vec2 light = vec2(-.03, .03);
  float slope = cobble(q + light).x - stone.x;
  vec3 stones = mix(vec3(.12, .1, .08), mix(vec3(.5, .47, .43), vec3(.36, .39, .45), stone.y), smoothstep(.05, .45, stone.x)) * clamp(1. - slope * 2.4, .4, 1.7);
  float blades = noise(vec2(p.x * 95. + noise(p * 12.) * 3.5, p.y * 22.));
  vec3 grass = mix(vec3(.045, .15, .015), vec3(.24, .44, .05), blades) * (.75 + .5 * noise(p * 5.));
  float across = p.x * .95 + .28 * (noise(p * 2.3 + 4.) - .5);
  float grown = smoothstep(-.06, .06, across + .52 - stone.x * .95 + (blades - .5) * .1);
  float cut = step(0., p.x);
  float amount = mix(cut, grown, on);
  float lip = on * smoothstep(.0, .5, amount) * smoothstep(1., .5, amount);
  return mix(stones, grass, amount) * (1. - .45 * lip);
}
`,
  },
});
