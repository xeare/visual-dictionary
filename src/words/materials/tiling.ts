import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Tiling',
  summary: 'The same patch repeats visibly',
  meaning:
    'A small texture is repeated to cover a large area, and the eye spots the pattern. It is the giveaway that ruins big floors, walls and terrain.',
  ask: 'Break up the visible tiling: vary the texture with random rotation, offset and large-scale color changes so no patch is seen twice. The "with" picture shows the problem.',
  right: ['After the fix, no feature repeats in rows', 'Small detail stays as sharp as before'],
  wrong: ['A grid of identical spots seen from far away', 'Blurring the texture to hide it'],
  searches:
    'repeating pattern repetition repeat obvious grid terrain texture wallpaper copy paste anti tiling same patch',
  confusedWith: [
    'material-blending',
    'scattering',
    'texture-stretching',
    'wood-grain',
    'pattern-break',
    'diamond-plate',
    'fabric-weave',
    'moire',
    'texture-bleeding',
    'tile-seams',
    'autotiling',
    'wave-function-collapse',
    'brickwork',
    'wicker',
    'triplanar-mapping',
    'trim-sheet',
    'detail-texture',
    'texture-atlas',
    'procedural-texture',
    'texel-density',
  ],
  order: 180,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 ground(vec2 q, vec2 seed, vec2 grain) {
  vec3 c = mix(vec3(.2, .3, .06), vec3(.3, .4, .1), noise(grain * 30.)) * (.8 + .4 * noise(grain * 4.));
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    vec2 at = .14 + .72 * vec2(hash(seed + f), hash(seed + f + 31.));
    float r = .05 + .1 * hash(seed + f + 11.), d = length((q - at) * vec2(1., 1.2)) + .035 * noise(q * 22. + f);
    vec3 patch_ = i < 2 ? vec3(.33, .2, .09) : i < 4 ? vec3(.5, .5, .47) : vec3(.85, .7, .12);
    c = mix(c, patch_ * (.8 + .4 * noise(q * 40.)), smoothstep(r, r - .02, d));
  }
  return c;
}
vec3 picture(vec2 p) {
  vec3 way = ray(p, vec3(0., 1.9, 0.), vec3(0., 0., -2.2), 1.7);
  vec2 at = way.xz * (1.9 / max(-way.y, .02)) * .95 + 40.;
  vec2 cell = floor(at), seed = mix(cell + .5, vec2(2., 5.), on);
  vec3 c = ground(fract(at), seed, mix(at, fract(at), on));
  if (on < .5) c *= .72 + .6 * noise(at * .7);
  return mix(c * 1.25, vec3(.6, .72, .8), smoothstep(5., 16., length(at - 40.)));
}
`,
  },
});
