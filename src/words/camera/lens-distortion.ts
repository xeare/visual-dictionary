import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lens distortion',
  summary: 'Straight lines bend at the edges',
  meaning:
    'Wide lenses bend straight lines outward near the edges of the picture, like a security camera or an action camera. A little feels real; a lot feels strange.',
  ask: 'Add barrel lens distortion: bend the image outward so straight lines curve more the nearer they are to the screen edges, leaving the center straight.',
  right: ['Lines through the center stay straight', 'Bending grows toward the corners'],
  wrong: ['Wobbling over time (that is heat shimmer)', 'Black corners showing where the picture ran out'],
  searches:
    'fisheye gopro security camera cctv curved bent warped wide angle bulge barrel old tv crt peephole',
  confusedWith: ['focal-length', 'chromatic-aberration', 'vignette'],
  order: 90,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  p *= mix(1., (.62 + .34 * dot(p, p) * .85), on);
  p *= mix(1., .98, on);
  // The front of an apartment building
  vec2 q = p * vec2(2.7, 2.5) + vec2(.5, .5), cell = floor(q), f = fract(q) - .5;
  vec3 c = vec3(.72, .34, .2) * (.88 + .16 * hash(floor(p * vec2(15., 32.) + vec2(.5 * mod(floor(p.y * 32.), 2.), 0.))));
  c *= mix(.72, 1., smoothstep(.02, .05, abs(fract(p.y * 32.) - .5) * .12 + .03));
  float sill = box(f - vec2(0., -.37), vec2(.33, .035), 0.), frame_ = box(f, vec2(.29, .34), .01), glass = box(f, vec2(.24, .29), .0);
  if (frame_ < 0.) c = vec3(.92, .9, .84);
  if (glass < 0.) {
    c = mix(vec3(.12, .2, .28), vec3(.45, .62, .72), smoothstep(-.3, .4, f.y + f.x * .7));
    float r = hash(cell);
    if (r > .72) c = vec3(1., .74, .32) * (1. - .4 * f.y);
    if (r < .3 && f.y > -.02) c = vec3(.85, .8, .7) * (.8 + .2 * step(.5, fract(f.y * 22.)));
    if (abs(f.x) < .014 || abs(f.y) < .014) c = vec3(.92, .9, .84);
  }
  if (sill < 0.) c = vec3(.8, .77, .7);
  if (abs(fract(q.y) - .02) < .03) c = vec3(.62, .58, .5);
  return c * .9;
}
`,
  },
});
