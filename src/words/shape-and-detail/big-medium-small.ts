import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Big, medium, small',
  summary: 'One large, few medium, many small',
  meaning:
    'A design reads best with one dominant shape, a few medium ones and a scatter of little ones. When everything is the same size, the eye has nowhere to start.',
  ask: 'Use big, medium, small shapes: one dominant mass taking about 60% of the design, two or three medium shapes for 30%, and small details for the rest, grouped rather than spread evenly.',
  right: ['One shape clearly leads', 'Small pieces gather near the big one'],
  wrong: ['Everything about the same size', 'Sizes stepping down evenly like a staircase'],
  searches:
    'primary secondary tertiary shapes 70 30 proportions variety of size boring rocks all the same size shape design composition rhythm rule',
  confusedWith: ['visual-hierarchy', 'rule-of-odds', 'greebles', 'scattering'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
const vec3 backdrop = vec3(.62, .42, .16);
// A boulder: a ball with flat sides cut off
float boulder(vec3 p, vec3 at, float size, float seed) {
  vec3 q = p - at;
  float d = length(q) - size;
  if (d > size * .5) return d;
  for (int i = 0; i < 9; i++) {
    float f = float(i) + seed * 7.;
    vec3 way = normalize(vec3(hash(vec2(f, 1.)), hash(vec2(f, 2.)), hash(vec2(f, 3.))) * 2. - 1. + vec3(0., .25, 0.));
    d = max(d, dot(q, way) - size * (.7 + .16 * hash(vec2(f, 4.))));
  }
  return d;
}
float shape(vec3 p) {
  const float fit = .8;
  p /= fit;
  float d = 1e3;
  if (on < .5) {
    for (int i = 0; i < 7; i++) {
      float f = float(i);
      vec3 at = i < 5 ? vec3(-1.12 + f * .56, .24, .1 + .22 * mod(f, 2.)) : vec3(-.3 + (f - 5.) * .6, .62, .06);
      d = min(d, boulder(p, at, .34, f + 1.));
    }
    return d * .9 * fit;
  }
  d = boulder(p * vec3(1.12, .86, 1.), vec3(-.25, .66, -.1), .9, 1.);
  d = min(d, boulder(p, vec3(.78, .32, .16), .46, 2.));
  d = min(d, boulder(p, vec3(-1.12, .24, .22), .36, 3.));
  for (int i = 0; i < 8; i++) {
    float f = float(i), size = .06 + .07 * hash(vec2(f, 9.));
    vec3 at = i < 5 ? vec3(.2 + f * .13, size * .5, .74 + .17 * hash(vec2(f, 5.))) : vec3(1.24 + (f - 5.) * .13, size * .5, .3 + .2 * hash(vec2(f, 6.)));
    d = min(d, boulder(p, at, size, f + 4.));
  }
  return d * .9 * fit;
}
Material material(vec3 p, inout vec3 n) {
  vec3 c = mix(vec3(.2, .27, .4), vec3(.36, .45, .58), smoothstep(-.2, .9, n.y)) * (.85 + .3 * noise(p * 7.));
  c = mix(c, vec3(.2, .38, .1), smoothstep(.72, .92, n.y + .15 * noise(p * 9.)) * .85);
  return Material(c, 0., .9, vec3(0.), 0., .3);
}
`),
  },
});
