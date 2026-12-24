import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Decals',
  summary: 'Marks stuck onto a surface',
  meaning:
    'Extra pictures projected onto a wall or floor, such as bullet holes, posters, stains and warning signs, without changing the texture underneath.',
  ask: 'Add decals: project separate marks such as cracks, stains and signs onto the existing surface, following its shape, without editing the base texture.',
  right: ['Marks follow the bumps of the wall', 'Each one can be moved or removed'],
  wrong: ['Marks floating slightly above the surface', 'Flickering where two overlap'],
  searches:
    'bullet holes stickers graffiti blood splatter footprints posters stains cracks scorch signs stamp projected mark ground crack spatter marks blast',
  confusedWith: [
    'grime',
    'edge-wear',
    'tiling',
    'permanence',
    'kintsugi',
    'inclusions',
    'engraving',
    'emissive-mask',
  ],
  order: 190,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float line(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
vec3 picture(vec2 p) {
  vec2 brick = p * vec2(2.4, 5.2);
  brick.x += .5 * mod(floor(brick.y), 2.);
  vec2 f = abs(fract(brick) - .5);
  float gap = smoothstep(.44, .48, max(f.x * .96 + .01, f.y * .98 - .03));
  vec3 c = mix(vec3(.5, .52, .55), vec3(.4, .42, .46), hash(floor(brick))) * (.86 + .28 * fbm(p * 14.));
  c = mix(c, vec3(.2, .21, .23), gap);
  if (on > .5) {
    float wear = smoothstep(.62, .42, fbm(p * 9. + 3.)) * (1. - gap * .7);
    // Warning stripes
    float band = box(p - vec2(0., -.72), vec2(3., .13), 0.);
    c = mix(c, mix(vec3(.02), vec3(.95, .62, .02), step(.5, fract((p.x + p.y) * 2.6))), smoothstep(.01, -.01, band) * (.35 + .65 * wear));
    // A sprayed arrow
    vec2 q = p - vec2(.62, .3);
    float arrow = min(line(q, vec2(-.4, 0.), vec2(.35, 0.)), min(line(q, vec2(.35, 0.), vec2(.12, .22)), line(q, vec2(.35, 0.), vec2(.12, -.22))));
    c = mix(c, vec3(.75, .04, .03), smoothstep(.085, .05, arrow) * (.75 + .25 * wear));
    // Bullet holes with cracks
    for (int i = 0; i < 4; i++) {
      float k = float(i);
      vec2 at = p - vec2(-.95 + .3 * k, .42 - .32 * hash(vec2(k, 4.)) + .1 * k);
      float r = length(at), a = atan(at.y, at.x);
      float crack = smoothstep(.02, 0., abs(sin(a * 3.5 + k)) * r) * smoothstep(.24, .08, r + .07 * noise(vec2(a * 3., k)));
      c = mix(c, c * 1.55 + .05, smoothstep(.12, .07, r + .03 * noise(at * 30.)));
      c = mix(c, vec3(.015), max(smoothstep(.055, .04, r), crack * .8));
    }
  }
  return c * (1.05 - .22 * length(p));
}
`,
  },
});
