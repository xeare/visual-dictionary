import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Texture atlas',
  summary: 'Many small pictures packed in one',
  meaning:
    'Many textures packed side by side into one big image, and each object uses only its own corner of it. The computer swaps images less often, so the game runs faster. Icons and tiles are often stored this way.',
  ask: 'Pack the textures into one atlas: a single square image holding all the small textures in a tidy grid, with a few pixels of padding around each, and point every object at its own cell.',
  right: ['One image holds everything', 'A little padding around each picture'],
  wrong: [
    'Neighbors leaking in at the edges (that is texture bleeding)',
    'Dozens of loose image files',
    'Long shared strips (that is a trim sheet)',
  ],
  searches:
    'sprite sheet spritesheet packing combine textures one image tileset minecraft performance draw calls icons grid',
  confusedWith: ['trim-sheet', 'texture-bleeding', 'flipbook', 'tiling'],
  order: 199,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 tile(float i, vec2 u) {
  vec2 q = floor(u * 16.) / 16. + 1. / 32., k = floor(u * 16.);
  float grain = hash(k + i * 31.), y = q.y;
  if (i < .5) return mix(vec3(.2, .5, .08), vec3(.35, .7, .14), grain);
  if (i < 1.5) { vec2 b = q * vec2(2., 4.); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); return f.y < .26 || f.x < .13 ? vec3(.7, .65, .58) : vec3(.65, .16, .09) * (.8 + .3 * grain); }
  if (i < 2.5) return fract(q.x * 4.) < .25 ? vec3(.24, .1, .03) : vec3(.6, .34, .13) * (.8 + .3 * hash(vec2(k.x, floor(k.y / 5.))));
  if (i < 3.5) return mix(vec3(.03, .2, .65), vec3(.2, .55, .95), step(.62, noise(q * vec2(4., 9.) + 3.)));
  if (i < 4.5) return mix(vec3(.9, .16, .01), vec3(1., .75, .08), step(.52, noise(q * 5. + 9.)));
  if (i < 5.5) { float d = length(q - .5 - vec2(0., .02)); return abs(q.x - .5) + abs(q.y - .5) < .36 ? mix(vec3(.1, .75, .8), vec3(.75, 1., 1.), step(q.x + 1. - q.y, .9)) : vec3(.3, .3, .34) * (.8 + .3 * grain); }
  if (i < 6.5) return mix(vec3(.9, .74, .42), vec3(.98, .85, .55), grain);
  if (i < 7.5) return max(abs(q.x - .5), abs(q.y - .5)) > .38 || abs(q.x - q.y) < .07 ? vec3(.42, .22, .07) : vec3(.72, .46, .18) * (.85 + .2 * grain);
  return min(fract(q.x * 2.), fract(q.y * 2.)) < .13 ? vec3(.16, .17, .2) : vec3(.42, .44, .5) * (.8 + .3 * grain);
}
vec3 picture(vec2 p) {
  vec3 c = vec3(.17, .1, .26) * (1.15 - .2 * length(p));
  float frame = box(p, vec2(.86), .015);
  if (on > .5) {
    c *= mix(.35, 1., smoothstep(-.02, .12, box(p - vec2(.04, -.04), vec2(.86), .02)));
    if (frame < 0.) c = vec3(.93);
  }
  for (int i = 0; i < 9; i++) {
    float k = float(i);
    vec2 cell = vec2(mod(k, 3.), floor(k / 3.)) - 1.;
    vec2 q = p - cell * .565;
    if (on < .5) {
      vec2 loose = cell * vec2(.86, .62) + .11 * (vec2(hash(vec2(k, 2.)), hash(vec2(k, 7.))) - .5);
      q = (p - loose) * turn(.9 * (hash(vec2(k, 4.)) - .5)) * 1.18;
      c *= mix(.45, 1., smoothstep(-.02, .1, box(q - vec2(.03, -.04), vec2(.285), .01)));
      if (box(q, vec2(.29), .01) < 0.) c = vec3(.93);
    }
    if (max(abs(q.x), abs(q.y)) < .262) c = tile(k, q / .524 + .5);
  }
  return c;
}
`,
  },
});
