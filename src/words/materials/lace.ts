import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lace',
  summary: 'Thread patterns full of holes',
  meaning:
    'Delicate cloth made of looped and knotted thread, where the holes are the pattern. Flowers and scalloped edges float on a net so fine that you see what is behind it.',
  ask: 'Make it lace: a fine see-through net of thin threads holding denser flowers and petals, with a scalloped edge and real holes that show what lies behind. Do not print a pattern on solid cloth.',
  right: ['You see what is behind through the holes', 'Dense flowers joined by thin net'],
  wrong: [
    'A pattern printed on solid cloth',
    'Colored thread sewn onto cloth (that is embroidery)',
    'Metal wires (that is filigree)',
  ],
  searches:
    'doily wedding dress veil curtain victorian gothic lolita delicate crochet trim see through grandma tablecloth pattern',
  confusedWith: ['filigree', 'embroidery', 'fabric-weave', 'perforated-metal'],
  order: 74,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float petal(vec2 p, float n, float mid, vec2 size) {
  float k = 2. * PI / n, a = mod(atan(p.x, p.y) + k * .5, k) - k * .5, r = length(p);
  return (length(vec2(r * sin(a), r * cos(a) - mid) / size) - 1.) * min(size.x, size.y);
}
float net(vec2 p, float n, float gap) {
  float a = atan(p.x, p.y) / (2. * PI) * n, r = log(length(p)) / gap;
  vec2 f = abs(fract(vec2(a + r, a - r)) - .5);
  return (.5 - max(f.x, f.y)) * length(p) * 2. * PI / n * .75;
}
float thread(vec2 p) {
  float r = length(p), edge = min(petal(p, 20., .82, vec2(.115, .1)), r - .8);
  if (on < .5) return edge;
  float d = net(p, 40., .155) - .0045;
  d = min(d, max(petal(p, 10., .34, vec2(.095, .16)), .012 - abs(petal(p, 10., .34, vec2(.05, .1)))));
  d = min(d, max(petal(p, 20., .63, vec2(.06, .075)), -petal(p, 20., .63, vec2(.024, .034))));
  d = min(d, max(petal(p, 10., .1, vec2(.028, .05)), .02 - r));
  d = min(d, min(abs(r - .185), min(abs(r - .52), abs(r - .735))) - .011);
  d = min(d, abs(edge + .012) - .014);
  d = min(d, petal(p, 20., .845, vec2(.032, .034)));
  return max(d, edge);
}
vec3 picture(vec2 p) {
  p *= turn(.1) * 1.04;
  vec2 plank = vec2(p.x * .7, p.y * 2.2 + .2);
  vec3 wood = mix(vec3(.22, .045, .05), vec3(.36, .09, .075), noise(vec2(plank.x * 4. + 7. * floor(plank.y), p.y * 38.)));
  wood *= mix(.4, 1., smoothstep(.0, .02, abs(fract(plank.y) - .5) * -1. + .5));
  wood *= mix(.42, 1., smoothstep(-.012, .03, thread(p + vec2(-.022, .026))));
  float d = thread(p), light = .75 + .3 * smoothstep(-.02, .0, d) * step(0., thread(p + vec2(-.008, .009)));
  vec3 cotton = vec3(.92, .88, .8) * light * (.88 + .16 * sin((p.x + p.y) * 260.) * sin((p.x - p.y) * 260.));
  return mix(cotton, wood, smoothstep(-.003, .003, d));
}
`,
  },
});
