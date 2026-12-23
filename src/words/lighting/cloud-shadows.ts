import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cloud shadows',
  summary: 'Patches of shade drift over land',
  meaning:
    'Large soft shadows from clouds slide slowly across the landscape. They make a big open area feel alive and give it depth.',
  ask: "Add cloud shadows: large, soft patches of shade drifting slowly across the terrain in the wind's direction.",
  right: ['Big soft patches, bigger than trees', 'They all drift the same way'],
  wrong: ['Small or fast-moving spots', 'Sharp edges on the shade'],
  searches:
    'open world landscape hills moving shade sky big shadows drifting patches fields flat boring terrain',
  confusedWith: ['volumetric-clouds', 'aerial-perspective', 'dappled-canopy'],
  order: 260,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
float land(vec2 p) { return 1.5 * noise(p * .16 + 3.) + .5 * noise(p * .42) - .6; }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 4.6, 7.), way = ray(p, from, vec3(0., .6, -5.5), 1.75), light = normalize(vec3(-.6, .75, .35));
  vec3 sky = mix(vec3(.72, .85, .93), vec3(.22, .48, .8), smoothstep(-.02, .35, way.y));
  float t = 2.;
  bool found = false;
  for (int i = zero; i < 90; i++) {
    vec3 q = from + way * t;
    float d = q.y - land(q.xz);
    if (d < .004 * t) { found = true; break; }
    t += d * .62;
    if (t > 70.) break;
  }
  if (!found) return sky;
  vec3 at = from + way * t;
  vec2 e = vec2(.05, 0.);
  vec3 n = normalize(vec3(land(at.xz - e) - land(at.xz + e), .1, land(at.xz - e.yx) - land(at.xz + e.yx)));
  // Fields, each its own green, with hedges between them
  vec2 field = at.xz * .42 + .3 * noise(at.xz * .3), cell = floor(field), f = fract(field), g = min(f, 1. - f);
  vec3 c = mix(vec3(.2, .42, .07), vec3(.5, .56, .13), hash(cell));
  if (hash(cell + 9.) > .7) c = vec3(.72, .58, .2);
  c *= .92 + .12 * step(.5, fract(f.x * 9.));
  c = mix(vec3(.05, .16, .05), c, smoothstep(.035, .06, min(g.x, g.y) + .02 * (noise(at.xz * 5.) - .5)));
  float shade = smoothstep(.44, .52, fbm(at.xz * .23 + vec2(-time * .11, time * .03) + 7.3));
  c *= vec3(1.15, 1.05, .85) * max(dot(n, light), 0.) * mix(1., mix(1.2, .06, shade), on) + vec3(.26, .32, .42);
  return mix(c, sky, smoothstep(12., 62., t));
}
`,
  },
});
