import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Trim sheet',
  summary: 'One strip of details reused everywhere',
  meaning:
    'A single texture made of long strips: a molding, a row of rivets, a grating, a plain band. Walls, doors and pillars all borrow pieces of those strips, so a whole building shares one small image and matches.',
  ask: 'Build it with a trim sheet: one texture of horizontal strips such as molding, rivets, vents and plain bands. Map every edge, frame and pillar to a strip that repeats along its length.',
  right: ['The same strips appear on different parts', 'Strips run along edges without stretching'],
  wrong: [
    'A separate texture for every part',
    'Many separate pictures packed together (that is a texture atlas)',
  ],
  searches:
    'trims strips molding edges reuse texture environment art modular building corridor sci-fi wall efficient borders frames',
  confusedWith: ['texture-atlas', 'modular-pieces', 'panel-lines', 'greebles', 'tiling'],
  order: 199,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// Strip number i at u along it and v across it, from 0 to 1.
vec3 strip(float i, float u, float v) {
  float e = min(v, 1. - v), f = fract(u) - .5;
  if (i < .5) {
    float wave = v - .5 - .16 * cos(u * PI * 2.);
    vec3 c = mix(vec3(.62, .3, .07), vec3(.95, .62, .2), smoothstep(-.02, .02, wave));
    return c * (.6 + .5 * smoothstep(.0, .12, e)) * (1. - .4 * smoothstep(.07, .0, abs(wave)));
  }
  if (i < 1.5) {
    float r = length(vec2(f, (v - .5) * .8));
    vec3 c = vec3(.13, .32, .42) * (.75 + .4 * smoothstep(.02, .14, e));
    return mix(c, vec3(.55, .75, .82) * (1. + 1.4 * (v - .5) - f), smoothstep(.2, .17, r));
  }
  if (i < 2.5) {
    float slot = max(abs(f + (v - .5) * .3) - .2, abs(v - .5) - .33);
    return mix(vec3(.02, .025, .04), vec3(.3, .33, .4) * (.8 + .4 * v), smoothstep(-.03, .03, slot));
  }
  return mix(vec3(.75, .13, .09), vec3(.55, .07, .06), step(.5, v)) * (.8 + .3 * smoothstep(.0, .08, e));
}
bool inside(vec2 p, vec2 low, vec2 high) { return all(greaterThan(p, low)) && all(lessThan(p, high)); }
vec3 picture(vec2 p) {
  vec3 c = vec3(.72, .7, .64);
  vec2 s = p - vec2(-1.17, -.42);
  if (box(s - vec2(.3, .42), vec2(.325, .445), .01) < 0.) c = vec3(.96);
  if (inside(s, vec2(0.), vec2(.6, .84))) return strip(3. - floor(s.y / .21), s.x / .15, fract(s.y / .21));
  // A gate built from the strips
  vec2 q = (p - vec2(.38, 0.)) / .86;
  vec3 blank = vec3(.42, .43, .45);
  float hit = -1.;
  vec2 at = vec2(0.);
  float x = abs(q.x);
  if (inside(vec2(x, q.y), vec2(-1.), vec2(.84, .62)) && q.y > -.84) { c = vec3(.27, .3, .34); if (x < .36 && q.y < .2) c = vec3(.05, .06, .09); }
  if (inside(vec2(x, q.y), vec2(-1., .62), vec2(.9, .83))) { hit = 0.; at = vec2(q.x, q.y - .62); }
  if (inside(vec2(x, q.y), vec2(-1., .41), vec2(.63, .62))) { hit = 2.; at = vec2(q.x, q.y - .41); }
  if (inside(vec2(x, q.y), vec2(.63, -.84), vec2(.84, .62))) { hit = 1.; at = vec2(q.y, x - .63); }
  if (inside(vec2(x, q.y), vec2(.36, -.7), vec2(.5, .34))) { hit = 3.; at = vec2(q.y, (x - .36) * 1.5); }
  if (inside(vec2(x, q.y), vec2(-1., .2), vec2(.5, .34))) { hit = 3.; at = vec2(q.x, (q.y - .2) * 1.5); }
  if (inside(vec2(x, q.y), vec2(-1., -.95), vec2(.95, -.84))) { hit = 0.; at = vec2(q.x, (q.y + .95) * 1.9); }
  if (hit >= 0.) c = mix(blank * (.85 + .25 * smoothstep(0., .03, min(at.y, .21 - at.y))), strip(hit, at.x / .15, at.y / .21), on);
  return c;
}
`,
  },
});
