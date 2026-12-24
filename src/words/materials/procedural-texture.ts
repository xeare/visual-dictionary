import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Procedural texture',
  summary: 'Pattern made by math, no picture',
  meaning:
    'The pattern is worked out from a formula at every point instead of read from an image. It never repeats or blurs, and it can run right through an object, so a cut shows the same pattern continuing inside.',
  ask: 'Use a procedural texture: compute the pattern from layered 3D noise at each point in space instead of using an image, so it has no seams, never repeats, and continues through cuts and holes.',
  right: ['Bands continue around corners and into the cut', 'No seams and no repeats'],
  wrong: [
    'The pattern breaks at every edge',
    'A smeared pattern inside the cut (that is texture stretching)',
  ],
  searches:
    'generated noise math formula shader no image infinite seamless solid texture 3d marble wood substance node',
  confusedWith: ['triplanar-mapping', 'perlin-noise', 'fractal-noise', 'marble-veining', 'tiling'],
  order: 183,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.5, .72, .66);
vec3 local(vec3 p) { p -= vec3(0., .72, 0.); p.xz *= turn(-.62); return p; }
float bite(vec3 q) { return length(q - vec3(.5, .55, .62)) - .62; }
float shape(vec3 p) { vec3 q = local(p); return max(box(q, vec3(.72), .02), -bite(q)); }
vec3 bands(vec3 q) {
  float v = q.y * 1.5 + q.x * .8 - q.z * .6 + 2.4 * fbm(q * 1.35 + 3.);
  float s = fract(v * 2.3), k = floor(v * 2.3);
  vec3 a = .5 + .45 * cos(1.6 * k + vec3(.2, 1.7, 3.6));
  vec3 b = .5 + .45 * cos(1.6 * (k + 1.) + vec3(.2, 1.7, 3.6));
  return mix(a, b, smoothstep(.72, .95, s)) * (.85 + .25 * sin(s * 25.));
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p), m = n;
  m.xz *= turn(-.62);
  vec3 a = abs(m);
  bool cut = bite(q) < .01;
  vec3 image = vec3(q.xy, 0.);
  if (cut) image = vec3(q.x * 1.4, .1, 4.);
  else if (a.y > a.x && a.y > a.z) image = vec3(q.xz + 5., 3.);
  else if (a.x > a.z) image = vec3(q.zy - 7., 6.);
  return Material(bands(on > .5 ? q : image) * .75, 0., .3, vec3(0.), .5, 1.);
}
`),
  },
});
