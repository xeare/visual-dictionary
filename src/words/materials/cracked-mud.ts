import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cracked mud',
  summary: 'Dry ground split into curled plates',
  meaning:
    'Wet mud shrinks as it dries and splits into flat, many-sided plates with deep gaps between them. The rims of the plates curl up. It says drought, desert or a lake that has dried out.',
  ask: 'Make the ground cracked mud: large, uneven, many-sided plates, deep dark gaps between them, and rims curling slightly upward. Add finer cracks inside some plates. Do not draw thin lines on flat ground.',
  right: ['Deep gaps with real thickness at the sides', 'Plate rims curl up and catch the light'],
  wrong: [
    'Thin lines on a flat surface (that is crackle glaze)',
    'Rounded, separate stones, like cobbles',
    'Square or evenly sized plates',
  ],
  searches:
    'dry cracked earth desert drought lake bed riverbed parched soil ground wasteland clay plates arid mad max dead land',
  confusedWith: [
    'crackle-glaze',
    'parallax',
    'fracture',
    'peeling-paint',
    'cobblestone',
    'basalt-columns',
    'rippled-sand',
    'fossil-imprint',
    'wrinkled-skin',
  ],
  order: 194,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// Distance to the nearest gap, and a number for the plate.
vec2 plate(vec2 p) {
  p += .16 * (vec2(noise(p * 2.7), noise(p * 2.7 + 8.)) - .5);
  vec2 base = floor(p), near = vec2(9.), id = vec2(0.);
  float edge = 9.;
  for (int k = 0; k < 2; k++) for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = base + vec2(x, y), way = c + .1 + .8 * vec2(hash(c), hash(c + 41.3)) - p;
    if (k == 0) { if (dot(way, way) < dot(near, near)) { near = way; id = c; } }
    else if (dot(way - near, way - near) > .001) edge = min(edge, dot(.5 * (way + near), normalize(way - near)));
  }
  return vec2(edge, hash(id + 5.));
}
float high(vec2 p) {
  if (on < .5) return 0.;
  vec2 s = plate(p * 1.25);
  return mix(-.24, .1 * exp(-s.x * 7.) + .03 * s.y, smoothstep(.035, .075, s.x));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.1, 3.2), way = ray(p, from, vec3(0., .42, -.9), 1.75), light = normalize(vec3(-.75, .55, -.35));
  vec3 sky = mix(vec3(.95, .72, .45), vec3(.25, .5, .72), smoothstep(0., .4, way.y));
  float ridge = .01 + .07 * noise(vec2(way.x / -way.z * 5., 2.));
  sky = mix(sky, vec3(.5, .3, .24), smoothstep(.004, 0., way.y - ridge));
  if (way.y > -.01) return sky;
  float t = (.15 - from.y) / way.y, far = -from.y / way.y;
  for (int i = zero; i < 44; i++) {
    vec3 at = from + way * t;
    float gap = at.y - high(at.xz);
    if (gap < .003 || at.y < -.24) break;
    t += min(gap * .7, .3) + .001 * t;
  }
  vec3 at = from + way * t;
  float h = high(at.xz), e = .012;
  vec3 n = normalize(vec3(h - high(at.xz + vec2(e, 0.)), e, h - high(at.xz + vec2(0., e))));
  float seen = 1.;
  for (int i = 1; i <= 7; i++) {
    vec3 up = at + light * .06 * float(i);
    seen = min(seen, 1. - smoothstep(0., .03, high(up.xz) - up.y));
  }
  float hair = on * smoothstep(.03, .01, plate(at.xz * 3.6 + 9.).x) * step(.45, noise(at.xz * .9 + 3.));
  vec3 mud = vec3(.56, .37, .22) * (.75 + .5 * fbm(at.xz * 5.));
  mud *= (1. - .45 * hair) * mix(.16, 1., smoothstep(-.2, -.01, at.y));
  vec3 c = mud * (.35 + 1.35 * max(dot(n, light), 0.) * seen);
  return mix(c, vec3(.85, .62, .42), smoothstep(4., 26., t) * .85);
}
`,
  },
});
