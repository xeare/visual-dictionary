import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Limited palette',
  summary: 'A few colors, used everywhere',
  meaning:
    'The whole picture is built from a handful of colors that repeat on everything. It looks planned and calm; when every object brings its own color, it looks chaotic.',
  ask: 'Use a limited palette: pick about five colors for the whole scene and reuse them, with lighter and darker versions, on everything. Do not give objects their own unrelated colors.',
  right: ['The same few colors come back everywhere', 'You could name all the colors in seconds'],
  wrong: ['Every object in a new color', 'Only one hue, with nothing to look at'],
  searches:
    'colors clash messy chaotic random asset store mismatch cohesive restricted palette few colors harmony too many colors rainbow consistent',
  confusedWith: [
    'color-script',
    'accent-color',
    'hue-shifting',
    'dithering',
    'game-boy-style',
    'analogous-colors',
    'monochromatic-palette',
    'pastel-palette',
  ],
  order: 38,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// A color as it looks on screen, turned into light
vec3 rgb(int h) { return pow(vec3((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255., vec3(2.2)); }
// 0 navy, 1 teal, 2 cream, 3 coral, 4 mustard
const int few[5] = int[5](0x223a5e, 0x3f9a94, 0xf6e3b4, 0xe9634a, 0xf2b13c);
const int many[24] = int[24](
  0x8fd0ff, 0xfff04a, 0xd9ff5c, 0x9b30ff, 0x23b83a, 0xff5fb8, 0x6b4a2a, 0x1fd6e0,
  0xff2a2a, 0x7a8a2a, 0xff9d00, 0x2747ff, 0xb6ffcb, 0xb0206a, 0xc9a0ff, 0x00a37a,
  0xffc9a0, 0x7d1f1f, 0x4affc0, 0xe0e0e0, 0xff7a5c, 0x5a2a8a, 0xb8c400, 0x0a7bd0);
// Each thing has a place in the small palette, and a color all its own in the large one.
vec3 paint(int thing, int shared) { return mix(rgb(many[thing % 24]), rgb(few[shared]), on); }
float boxed(vec2 p, float x, float y, float w, float h) { return step(box(p - vec2(x, y), vec2(w, h), .0), 0.); }
vec3 picture(vec2 p) {
  // The colors in use
  if (p.y < -.76) {
    float count = mix(16., 5., on), x = (p.x / 1.16 * .5 + .5) * count, i = floor(x);
    if (x < 0. || x > count || abs(p.y + .88) > .075 || abs(fract(x) - .5) > .5 - .035 * count / 5.) return rgb(0x17171f);
    return on > .5 ? rgb(few[int(i)]) : rgb(many[int(i)]);
  }
  vec3 c = paint(0, 2);
  c = mix(c, paint(1, 4), step(length(p - vec2(.62, .62)), .2));
  c = mix(c, paint(2, 1), step(p.y, .12 + .22 * sin(p.x * 2.4 + 1.)));
  // Houses in a row
  for (int i = 0; i < 4; i++) {
    float f = float(i), x = -1.05 + f * .7, tall = .28 + .2 * fract(f * .62 + .3);
    vec2 q = p - vec2(x, -.3);
    int k = 3 + i * 5;
    int wall = int[4](3, 2, 1, 4)[i], roof = int[4](0, 3, 0, 1)[i], door = int[4](4, 0, 2, 0)[i], awning = int[4](2, 1, 3, 3)[i];
    c = mix(c, paint(k, wall), boxed(q, 0., tall * .5, .3, tall * .5 + .02));
    c = mix(c, paint(k + 1, roof), step(max(q.y - tall - .3 + abs(q.x) * .8, tall - q.y), 0.));
    for (int j = 0; j < 2; j++) c = mix(c, paint(k + 2, on > .5 && wall == 2 ? 0 : 2), boxed(q, -.13 + .26 * float(j), tall - .1, .06, .07));
    c = mix(c, paint(k + 3, door), boxed(q, .13, .07, .075, .13));
    float stripe = step(.5, fract(q.x * 9.));
    c = mix(c, mix(paint(k + 4, awning), paint(k + 7, awning == 2 ? 3 : 2), stripe), boxed(q, -.12, .1, .14, .045));
  }
  // The quay, two trees, a boat and the water
  c = mix(c, paint(5, 0), step(p.y, -.3));
  for (int i = 0; i < 2; i++) {
    vec2 q = p - vec2(i == 0 ? -.72 : .69, -.3);
    c = mix(c, paint(6 + i, 0), boxed(q, 0., .1, .018, .12));
    c = mix(c, paint(4 + i * 7, i == 0 ? 1 : 3), step(length(q - vec2(0., .3)) - .13, 0.));
  }
  c = mix(c, paint(7, 1), step(p.y, -.42));
  c = mix(c, paint(23, 2), step(abs(p.y + .55 + .012 * sin(p.x * 18. + time)), .008) + step(abs(p.y + .7 + .012 * sin(p.x * 15. - time)), .008));
  vec2 b = p - vec2(.08, -.55 + .012 * sin(time * 1.4));
  c = mix(c, paint(10, 2), step(max(max(-b.x + .025, b.x * 1.25 + b.y - .47), .1 - b.y), 0.));
  c = mix(c, paint(13, 4), step(max(max(b.x + .01, -b.x * 1.5 + b.y - .4), .1 - b.y), 0.));
  c = mix(c, paint(17, 0), boxed(b, .008, .25, .012, .25));
  c = mix(c, paint(8, 3), step(max(abs(b.y) - .08, abs(b.x) - .36 - b.y * .9), 0.));
  return mix(c, paint(20, 4), boxed(b, 0., .06, .44, .018));
}
`,
  },
});
