import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Triplanar mapping',
  summary: 'Pattern laid on from three sides',
  meaning:
    'The texture is laid onto the object from the top, the front and the side, and the three are blended where they meet. The pattern keeps its size everywhere, so rocks, cliffs and statues need no hand-made unwrapping.',
  ask: 'Use triplanar mapping: project the texture along all three axes and blend by the direction the surface faces, with a tight blend zone, so the pattern keeps one size everywhere.',
  right: ['The pattern is the same size on every side', 'Soft blends where directions change'],
  wrong: [
    'Long streaks down steep sides (that is texture stretching)',
    'Wide, blurry double patterns in the blend zones',
  ],
  searches:
    'three way projection box projection cube no uv unwrap rocks cliffs terrain texture seamless world space stretched fix',
  confusedWith: ['texture-stretching', 'procedural-texture', 'tiling', 'material-blending'],
  order: 181,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${bust}
vec3 backdrop = vec3(.3, .32, .36);
float shape(vec3 p) { p.xz *= turn(-.45); return bust(p); }
float tiles(vec2 q) {
  q *= 7.;
  vec2 f = abs(fract(q) - .5);
  return mix(mod(floor(q.x) + floor(q.y), 2.) * .75 + .2, .05, smoothstep(.44, .47, max(f.x, f.y)));
}
Material material(vec3 p, inout vec3 n) {
  p.xz *= turn(-.45);
  vec3 m = n;
  m.xz *= turn(-.45);
  vec3 side = pow(abs(m), vec3(7.));
  side /= side.x + side.y + side.z;
  float x = tiles(p.zy), y = tiles(p.xz), z = tiles(p.xy);
  vec3 three = side.x * mix(vec3(.45, .03, .03), vec3(1., .55, .42), x) + side.y * mix(vec3(.03, .28, .08), vec3(.62, .95, .5), y) + side.z * mix(vec3(.03, .1, .42), vec3(.5, .75, 1.), z);
  vec3 one = mix(vec3(.03, .28, .08), vec3(.62, .95, .5), y);
  return Material(mix(one, three, on) * .8, 0., .7, vec3(0.), 0., 1.);
}
`),
  },
});
