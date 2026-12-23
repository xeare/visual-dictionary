import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Analogous colors',
  summary: 'Neighbors on the color wheel',
  meaning:
    'Colors that sit next to each other on the color wheel, such as red, orange and yellow, or blue, teal and green. They blend easily and feel calm and natural, like a sunset or a forest.',
  ask: 'Use analogous colors: pick two to four neighboring hues on the color wheel, let one lead, and vary light and dark so shapes stay clear. Do not bring in a hue from the opposite side.',
  right: ['All hues lie in one slice of the color wheel', 'The picture feels like one family'],
  wrong: [
    'Hues from all around the wheel fighting each other',
    'Opposite colors side by side (that is complementary colors)',
    'Only one hue (that is a monochromatic palette)',
  ],
  searches:
    'color harmony color wheel neighbors similar colors sunset autumn palette scheme clashing colors warm family blend rainbow mess',
  confusedWith: ['complementary-colors', 'monochromatic-palette', 'limited-palette'],
  order: 35,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 wheel(float h) { vec3 c = clamp(abs(fract(h + vec3(0., 2., 1.) / 3.) * 6. - 3.) - 1., 0., 1.); return c * c; }
vec3 balloon(vec3 c, vec2 p, vec2 at, float s, float seed) {
  vec2 q = (p - at) / s;
  // Hues from anywhere, or only from red to yellow.
  float any = fract(seed * .381 + .31), near_ = mix(-.045, .15, fract(seed * .618));
  float hue = mix(any, near_, on), other = mix(fract(any + .43), near_ + .065, on);
  float d = length(vec2(q.x, max(q.y, q.y * .72))) - .5;
  d = min(d, max(abs(q.x) - .32 - (q.y + .42) * .62, max(-q.y - .74, q.y + .3)));
  float stripe = step(0., sin(asin(clamp(q.x / max(sqrt(max(.26 - q.y * q.y * .6, .01)), .1), -1., 1.)) * 6.));
  vec3 tint = mix(wheel(hue), wheel(other), stripe);
  tint = mix(tint, vec3(.9), .06) * (1. - .4 * smoothstep(-.1, .6, q.x - q.y * .4));
  c = mix(c, vec3(.18, .08, .04), fill(max(abs(abs(q.x) - .1) - .008, abs(q.y + .82) - .1) * s));
  c = mix(c, tint, fill(d * s));
  return mix(c, vec3(.3, .14, .05), fill(box(q + vec2(0., .97), vec2(.12, .09), .02) * s));
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(1., .93, .84), vec3(.97, .8, .66), smoothstep(-1., 1., p.y));
  c = mix(c, vec3(.75, .52, .42), fill(p.y + .72 - .18 * noise(vec2(p.x * 2., 1.))));
  c = balloon(c, p, vec2(-.72, .52), .42, 1.);
  c = balloon(c, p, vec2(.82, .62), .38, 2.);
  c = balloon(c, p, vec2(.12, .6), .34, 7.);
  c = balloon(c, p, vec2(-.38, .02), .68, 3.);
  c = balloon(c, p, vec2(.98, -.18), .44, 4.);
  return balloon(c, p, vec2(.38, -.08), .8, 5.);
}
`,
  },
});
