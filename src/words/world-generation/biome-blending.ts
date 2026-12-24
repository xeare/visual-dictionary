import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Biome blending',
  summary: 'One landscape fades into the next',
  meaning:
    'Where two kinds of land meet, such as desert and forest, they mix over a wide ragged border: a few cactuses among the trees, grass thinning into sand. A hard line looks like a map error.',
  ask: 'Add biome blending: mix neighboring biomes across a wide, noise-shaped border, blending ground color, plants and height together. No straight or single-pixel edges.',
  right: ['A ragged border with islands of each side', 'Plants thin out gradually'],
  wrong: ['A ruler-straight line between sand and snow', 'A blurry smear of mixed color'],
  searches:
    'hard edge between desert and forest transition border minecraft biomes snow meets sand climate zones gradual change',
  confusedWith: ['material-blending', 'distance-fog', 'fractal-noise', 'vertex-colors'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 sand(vec2 p) { return vec3(.86, .6, .28) * (.88 + .16 * sin(p.x * 26. + 5. * noise(p * 3.) + p.y * 16.) * .5 + .1 * noise(p * 40.)); }
vec3 grass(vec2 p) { return mix(vec3(.12, .34, .08), vec3(.24, .48, .12), noise(p * 24.)); }
vec3 snow(vec2 p) { return vec3(.86, .92, 1.) * (.86 + .16 * noise(p * 7.)); }
vec3 picture(vec2 p) {
  float x = p.x, ragged = (fbm(p * 2.6) - .5) * 1.5 + (noise(p * 26.) - .5) * .34;
  float s = on > .5 ? x + ragged : x;
  float a = on > .5 ? smoothstep(-.47, -.39, s) : step(-.43, s), b = on > .5 ? smoothstep(.4, .48, s) : step(.44, s);
  vec3 c = mix(mix(sand(p), grass(p), a), snow(p), b);
  vec2 cell = floor(p * 5.2), f = fract(p * 5.2) - .5;
  float r = hash(cell + 3.), k = hash(cell + 11.);
  vec2 at = (cell + .5) / 5.2;
  float here = at.x + (on > .5 ? (fbm(at * 2.6) - .5) * 1.5 + (k - .5) * .5 : 0.);
  vec2 off = f - .22 * (vec2(hash(cell + 5.), hash(cell + 8.)) - .5);
  bool dry = here < -.43, cold = here > .44;
  float size = dry ? .13 : .31;
  if (r > (dry ? .62 : .32)) {
    c *= 1. - .45 * smoothstep(size + .04, size - .04, length(off - vec2(.09, -.1)));
    vec3 leaf = dry ? vec3(.2, .42, .16) : cold ? mix(vec3(.12, .3, .26), vec3(.95), smoothstep(-.02, .16, off.y - off.x + .1 * noise(p * 30.))) : vec3(.05, .24, .07) * (1.2 + 1.6 * smoothstep(-.2, .3, off.y - off.x));
    c = mix(leaf, c, smoothstep(size - .015, size + .015, length(off) + .04 * noise(p * 34.)));
  }
  return c;
}
`,
  },
});
