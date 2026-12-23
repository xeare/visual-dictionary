import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Complementary colors',
  summary: 'Opposite colors make each other pop',
  meaning:
    'Two colors from opposite sides of the color wheel, such as orange and blue. Side by side, each makes the other look stronger, so a subject jumps out of its background.',
  ask: 'Use complementary colors: make the background the opposite hue of the subject, such as teal behind orange. Do not split them equally; let one color dominate.',
  right: ['The subject jumps out at once', 'Two main hues from opposite sides of the color wheel'],
  wrong: [
    'Subject and background in the same color family',
    'Only light against dark (that is value contrast)',
  ],
  searches:
    'teal and orange opposite colors color wheel blue orange pop stand out vibrant blends into background hero contrast movie poster',
  confusedWith: ['value-contrast', 'accent-color', 'color-grading', 'analogous-colors'],
  order: 34,
  picture: {
    kind: 'painted',
    still: 0.4,
    glsl: /* glsl */ `
// A color as it looks on screen, turned into light
vec3 rgb(int h) { return pow(vec3((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255., vec3(2.2)); }
vec3 wheel(float turns) { return .5 + .5 * cos(6.2832 * (turns + vec3(0., .667, .333))); }
vec3 picture(vec2 p) {
  // The water is just as light or dark in both. Only its hue changes.
  float depth = smoothstep(-1.1, 1.1, p.y + .15 * sin(p.x * 2.));
  vec3 cool = mix(rgb(0x04606f), rgb(0x16a3ad), depth), warm = rgb(0xe2702a);
  vec3 c = mix(warm * luma(cool) / luma(warm), cool, on);
  float beam = smoothstep(.45, .8, noise(vec2(p.x * 3. - p.y * 1.3 + time * .15, 2.)));
  c *= 1. + .28 * beam * depth;
  float weed = 9.;
  for (int i = 0; i < 9; i++) {
    float f = float(i), x = -1.45 + f * .36 + .1 * sin(f * 7.), tall = -.45 - .3 * hash(vec2(f, 3.));
    float sway = .07 * sin(p.y * 5. + time * 1.2 + f * 2.) * (p.y + 1.);
    weed = min(weed, max(abs(p.x - x - sway) - .06 * (1. - (p.y + 1.) / (tall + 1.02)), p.y - tall));
  }
  c = mix(c, c * .5, step(weed, 0.));
  for (int i = 0; i < 6; i++) {
    float f = float(i), up = mod(f * .37 + time * .16, 1.) * 2.2 - 1.1;
    float d = length(p - vec2(.8 + .07 * sin(f * 3. + time), up)) - .025 - .012 * mod(f, 3.);
    c = mix(c, c * 1.7 + .03, smoothstep(.012, .0, abs(d)));
  }
  // A goldfish
  vec2 q = (p - vec2(.08, -.12 + .025 * sin(time * 1.5))) / .9;
  float wag = .1 * sin(time * 3.) * smoothstep(-.1, -.95, q.x);
  q.y -= wag;
  float body = length(q * vec2(.78, 1.25 + .3 * smoothstep(.1, -.6, q.x))) - .44;
  vec2 t = vec2(q.x + .42, abs(q.y));
  float tail = max(max(-t.x - .62 + .25 * cos(t.y * 5.), t.x - .1), max(t.y - .08 + t.x * .78, -t.y - .2 - t.x * .5));
  float back = max(length((q - vec2(-.02, .28)) * vec2(.85, 1.)) - .32, -(length(q - vec2(-.42, .6)) - .3));
  float belly = max(length((q - vec2(-.16, -.38)) * vec2(1.2, .8)) - .19, q.x - .02);
  vec3 orange = rgb(0xff7a1a), deep = rgb(0xd9480f), pale = rgb(0xffb35c);
  if (min(min(tail, back), belly) < 0.) c = mix(deep, orange, .5 + .5 * sin((tail < 0. ? atan(q.y, -q.x - .25) * 26. : q.x * 45. + q.y * 12.)));
  if (body < 0.) {
    c = mix(orange, pale, smoothstep(.0, -.42, q.y));
    c = mix(c, deep, smoothstep(.12, .42, q.y) * .7);
    vec2 s = vec2(q.x * 9. + .5 * mod(floor(q.y * 11.), 2.), q.y * 11.);
    float scale = length(fract(s) - vec2(.2, .5));
    c = mix(c, deep, .4 * smoothstep(.55, .72, scale) * smoothstep(.2, .1, q.x));
    c = mix(c, deep, .8 * smoothstep(.02, .0, abs(length(q - vec2(.36, .0)) - .22)) * step(q.x, .3));
    float fin = max(length((q - vec2(-.02, -.08)) * vec2(.8, 1.4)) - .15, q.x - .08);
    c = mix(c, deep, step(fin, 0.));
    float eye = length(q - vec2(.37, .08));
    c = mix(c, vec3(1.), step(eye, .085));
    c = mix(c, vec3(.01), step(eye, .058));
    c = mix(c, vec3(1.), step(length(q - vec2(.39, .105)), .018));
  }
  // The color wheel, with the two main colors marked
  vec2 w = p - vec2(.86, .64);
  float r = length(w), turnAt = atan(w.y, w.x) / 6.2832;
  if (r < .29) c = rgb(0x14161c);
  if (abs(r - .2) < .06) c = pow(clamp(wheel(turnAt + .08), 0., 1.), vec3(1.6)) * .85;
  vec2 one = .2 * vec2(1., 0.), other = on > .5 ? -one : .2 * vec2(cos(.55), sin(.55));
  vec2 line = other - one;
  float link = length(w - one - line * clamp(dot(w - one, line) / dot(line, line), 0., 1.)) - .011;
  float dots = min(length(w - one), length(w - other)) - .05;
  if (min(link, dots) < 0.) c = vec3(1.);
  return c;
}
`,
  },
});
