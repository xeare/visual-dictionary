import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Moire',
  summary: 'False waves over fine stripes',
  meaning:
    'When stripes or grids are finer than the pixels showing them, large curved waves appear that are not really there, as on a striped shirt on television.',
  ask: 'Fix the moire: use mipmaps and anisotropic filtering, fade very fine patterns to their average color with distance, and avoid stripes close to one pixel wide. The "with" picture shows the problem.',
  right: ['After the fix, fine stripes blend into an even tone', 'No waves drift when the camera moves'],
  wrong: ['Big swirls across a finely striped surface', 'Coarse stripes that are really part of the design'],
  searches:
    'moiré wavy pattern interference striped shirt tv weird lines on grill mesh fence brick far away aliasing swirl',
  confusedWith: ['pixel-shimmer', 'tiling', 'halftone'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float stripes(vec2 q) { return step(.5, fract(q.y * 61. + 2.6 * q.x * q.x + 1.5 * sin(q.x * 1.3 + time * .15))); }
vec3 picture(vec2 p) {
  // A magnifier on the stripes that are really there
  vec2 lens = p - vec2(.56, -.48);
  float r = length(lens);
  if (r < .34) return mix(vec3(.05, .1, .16), vec3(.8, .86, .84), stripes(vec2(.3, .1) + lens * .16));
  if (r < .38) return vec3(1., .79, .24);
  float pixel = 1. / 64.;
  vec2 cell = floor(p / pixel) * pixel;
  vec3 wall = vec3(.62, .3, .2) * (.85 + .2 * noise(p * 8.));
  vec2 frame = abs(p) - vec2(.9, .78);
  float edge = max(frame.x, frame.y);
  if (edge > .09) return wall * (1. - .35 * smoothstep(.2, .09, edge));
  if (edge > 0.) return vec3(.88, .84, .74) * (.8 + .2 * step(p.x + p.y, 0.));
  float v = 0.;
  if (on > .5) v = stripes(cell);
  else for (int i = 0; i < 24; i++) v += stripes(cell + pixel * vec2(.5, (float(i) + .5) / 24. * 2.)) / 24.;
  vec3 c = mix(vec3(.05, .1, .16), vec3(.8, .86, .84), v);
  if (abs(p.x) < .018) c = vec3(.75, .71, .62);
  return c;
}
`,
  },
});
