import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Scattering',
  summary: 'Natural random spread, not a grid',
  meaning:
    'Trees, rocks and grass are placed by rules instead of by hand: clusters, gaps, random size and turn, and nothing on steep slopes or paths.',
  ask: 'Scatter the plants and rocks: vary size, rotation and spacing, form clusters with clear gaps, and keep them off paths, water and steep slopes.',
  right: ['Clusters and clearings', 'Small plants gather near large ones'],
  wrong: ['Even rows like an orchard', 'Identical copies all facing the same way'],
  searches:
    'forest trees placement random rocks foliage procedural vegetation spread grid rows natural clumps biome pcg',
  confusedWith: ['tiling', 'set-dressing', 'terrazzo', 'big-medium-small'],
  order: 110,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float path(vec2 p) { return abs(p.y - .32 * sin(p.x * 1.5) - .1) - .085; }
void plant(vec2 p, vec2 at, float size, float kind, inout vec3 c) {
  vec2 q = (p - at) / size;
  float shade_ = length((q - vec2(.35, -.3)) * vec2(.8, 1.1)) - .92;
  c *= mix(.55, 1., smoothstep(-.25, .15, shade_));
  if (kind > .82) {
    float d = length(q * vec2(1., 1.2)) - .55 + .18 * noise(p * 26. + at * 9.);
    if (d < 0.) c = vec3(.5, .49, .47) * clamp(.8 + (q.y - q.x) * .55, .4, 1.4);
    return;
  }
  float a = atan(q.y, q.x) + kind * 9., r = length(q), leaves = r - .86 + .13 * sin(a * 7.) + .1 * noise(q * 5. + at * 7.);
  if (leaves < 0.) {
    vec3 green = kind < .3 ? vec3(.05, .25, .13) : kind < .6 ? vec3(.14, .36, .08) : vec3(.45, .36, .05);
    c = green * clamp(.85 + (q.y - q.x) * .6, .35, 1.6) * (.8 + .4 * noise(q * 9. + at * 5.));
  }
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.28, .42, .12), vec3(.42, .52, .18), fbm(p * 3.));
  c = mix(c, vec3(.72, .56, .34) * (.92 + .16 * noise(p * 20.)), smoothstep(.02, -.02, path(p) + .03 * (noise(p * 9.) - .5)));
  const float gap = .235;
  vec2 cell = floor(p / gap);
  // From the top down, so nearer plants cover farther ones
  for (int j = 2; j >= -2; j--) for (int i = -2; i <= 2; i++) {
    vec2 g = cell + vec2(i, j), at = (g + .5) * gap;
    float size = .082, kind = .2;
    if (on > .5) {
      float r = hash(g), crowd = fbm(at * 1.7 + 8.);
      at += (vec2(hash(g + 5.), hash(g + 8.)) - .5) * gap * 1.15;
      if (crowd + .22 * (r - .5) < .47 || path(at) < .07) {
        if (r > .8 && path(at) > .03) plant(p, at, .024 + .02 * hash(g + 2.), .95, c);
        continue;
      }
      size = mix(.05, .15, pow(hash(g + 2.), 1.4) * smoothstep(.42, .62, crowd));
      kind = hash(g + 1.);
    }
    plant(p, at, size, kind, c);
  }
  return c;
}
`,
  },
});
