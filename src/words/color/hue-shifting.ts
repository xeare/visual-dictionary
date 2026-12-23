import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Hue shifting',
  summary: 'Shadows change color, not just darken',
  meaning:
    'As a surface gets darker, its color also slides around the color wheel: green turns blue in shadow and yellow in light. Shadows made by only adding black look dirty and dull.',
  ask: 'Use hue-shifted shading: slide the hue about 10 to 20 degrees per shade, cooler toward shadow and warmer toward light. Do not make shadows by only adding black.',
  right: ['Shadows lean blue or purple', 'Lit parts lean yellow', 'Each shade is a slightly different color'],
  wrong: [
    'Shadows that are the same color mixed with black',
    'The whole picture tinted (that is color grading)',
  ],
  searches:
    'muddy dirty dull shadows black shading lifeless colors vibrant shadow blue purple shadows ramp palette pixel art richer',
  confusedWith: ['color-temperature', 'color-grading', 'limited-palette'],
  order: 32,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// A color as it looks on screen, turned into light
vec3 rgb(int h) { return pow(vec3((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255., vec3(2.2)); }
// Five shades from dark to light. "Without" has exactly the same brightness, but only one hue.
vec3 pearShade(int i) {
  vec3 shifted = rgb(int[5](0x23387c, 0x17766f, 0x3fa84c, 0x9fd03a, 0xf6ee62)[i]), plain = rgb(0x4fae3a);
  float light = luma(shifted) / luma(plain);
  return mix(light > 1.6 ? mix(plain * 1.6, vec3(1.), (light - 1.6) * .3) : plain * light, shifted, on);
}
vec3 plumShade(int i) {
  vec3 shifted = rgb(int[5](0x4a1f72, 0x9c2360, 0xdc4338, 0xfa8a30, 0xffdc60)[i]), plain = rgb(0xd9482f);
  float light = luma(shifted) / luma(plain);
  return mix(light > 1.5 ? mix(plain * 1.5, vec3(1.), (light - 1.5) * .22) : plain * light, shifted, on);
}
vec3 shadeOf(bool pear, float t) {
  t = clamp(t, 0., .999) * 5. - .5;
  int i = int(clamp(floor(t), 0., 3.));
  float f = smoothstep(.2, .8, t - float(i));
  return pear ? mix(pearShade(i), pearShade(i + 1), f) : mix(plumShade(i), plumShade(i + 1), f);
}
float pear(vec3 p) {
  p -= vec3(-.72, 0., 0.);
  return blend(length(p - vec3(0., .62, 0.)) - .62, length(p - vec3(.03, 1.3, 0.)) - .33, .5);
}
float apple(vec3 p) {
  p -= vec3(.68, .58, .1);
  float r = length(p.xz);
  return (length(vec2(r - .16, p.y * 1.02)) - .5) * .9;
}
float stems(vec3 p) {
  return min(capsule(p, vec3(-.69, 1.5, 0.), vec3(-.58, 1.86, 0.), .035), capsule(p, vec3(.68, .95, .1), vec3(.78, 1.3, .1), .033));
}
float map(vec3 p) { return min(min(min(pear(p), apple(p)), stems(p)), p.y); }
vec3 picture(vec2 p) {
  // The five shades of each fruit, side by side
  if (p.y < -.6) {
    float x = p.x / 1.16;
    vec2 cell = vec2(fract((abs(x) - .06) / .94 * 5.), (p.y + .8) / .13);
    if (abs(x) < .06 || abs(x) > 1. || abs(cell.y) > 1.) return rgb(0x1c1a2b);
    float at = (x < 0. ? x + 1. : x - .06) / .94;
    int i = int(clamp(floor(at * 5.), 0., 4.));
    return x < 0. ? pearShade(i) : plumShade(i);
  }
  vec3 from = vec3(0., 1.5, 6.), way = ray(p, from, vec3(0., .5, 0.), 3.6);
  vec3 light = normalize(vec3(-.65, .8, .5)), floorColor = rgb(0x6f86a8);
  float t = march(from, way, 25.);
  if (t < 0.) return rgb(0x8ba3c4);
  vec3 at = from + way * t, n = normalAt(at);
  if (min(min(pear(at), apple(at)), stems(at)) > at.y) {
    float lit = shadow(at, light, .12);
    return mix(mix(rgb(0x3b4663), floorColor, lit) * mix(.6, 1., occlusion(at, n)), rgb(0x8ba3c4), smoothstep(1., 12., -at.z));
  }
  if (stems(at) < .01) return rgb(0x4a3328) * (.5 + max(dot(n, light), 0.));
  float lit = max(dot(n, light), 0.) * shadow(at + n * .02, light, .2);
  float shade = .07 + .1 * (n.y * .5 + .5) * occlusion(at, n) + .13 * max(dot(n, vec3(.2, .1, .9)), 0.) + .66 * lit;
  shade += .22 * smoothstep(.93, 1., dot(n, normalize(light - way)));
  return shadeOf(pear(at) < apple(at), shade);
}
`,
  },
});
