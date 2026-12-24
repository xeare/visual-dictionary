import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Height fog',
  summary: 'Fog lying low in valleys',
  meaning:
    'Fog that is thick near the ground and thins out with height, so it fills valleys and treetops, roofs and towers stick out of it.',
  ask: 'Add height fog: thickest at the lowest points and fading out with height, so valleys fill up and tall things rise out of it.',
  right: ['Tops are clear, bases disappear', 'A soft top edge that follows the low ground'],
  wrong: [
    'Fog that hides far things equally at any height (that is distance fog)',
    'A flat line where the fog stops',
  ],
  searches: 'ground fog mist valley morning low fog swamp graveyard misty treetops creeping exponential dawn',
  confusedWith: ['distance-fog', 'volumetric-fog', 'aerial-perspective', 'sea-of-clouds', 'fog-of-war'],
  order: 20,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
float land(vec2 p) { return 2.3 * noise(p * .17 + 2.) + .6 * noise(p * .5) - 1.; }
float pines(vec3 p) {
  vec2 cell = floor(p.xz / 1.7), f = p.xz - (cell + .5 + .5 * (vec2(hash(cell), hash(cell + 9.)) - .5)) * 1.7;
  float tall = .9 + 1. * hash(cell + 3.), y = p.y - land(p.xz - f);
  return max(length(f) - (tall - y) * .23 * (.72 + .4 * fract(-y * 3.4 + hash(cell))), y - tall) * .55;
}
float map(vec3 p) {
  float d = min((p.y - land(p.xz)) * .7, pines(p));
  // A church on the hill
  vec3 q = p - vec3(1.1, land(vec2(1.1, -4.)) - .1, -4.);
  d = min(d, box(q - vec3(0., .5, 0.), vec3(.32, .55, .55), .01));
  d = min(d, max(max(dot(vec2(abs(q.x), q.y - 1.5), vec2(.78, .62)), .95 - q.y), abs(q.z) - .62) * .9);
  d = min(d, box(q - vec3(0., .9, .62), vec3(.2, .95, .2), .01));
  return min(d, max((length(q.xz - vec2(0., .62)) - (2.75 - q.y) * .24) * .9, 1.8 - q.y));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 3.4, 5.5), way = ray(p, from, vec3(.2, .9, -4.), 1.9), sun = normalize(vec3(-.6, .4, -.45));
  vec3 sky = mix(vec3(.98, .74, .52), vec3(.4, .52, .72), smoothstep(-.12, .42, way.y));
  float t = march(from, way, 34.);
  vec3 c = sky;
  float far = 34.;
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at), q = at - vec3(1.1, 0., -4.);
    bool church = abs(q.x) < .5 && abs(q.z) < 1. && pines(at) > .01 && at.y > land(at.xz) + .03;
    c = church ? (n.y > .3 || at.y > land(vec2(1.1, -4.)) + 1.72 ? vec3(.25, .09, .07) : vec3(.62, .56, .48)) : pines(at) < .01 ? vec3(.03, .1, .06) : vec3(.12, .17, .06);
    c *= vec3(1.4, 1., .65) * max(dot(n, sun), 0.) + vec3(.32, .42, .6) * (.6 + .4 * n.y);
    c = mix(c, sky, smoothstep(9., 34., t) * .8);
    far = t;
  }
  if (on > .5) {
    float clear = 1.;
    for (int i = zero; i < 46; i++) {
      float s = (float(i) + hash(p * 91.)) / 46. * min(far, 26.);
      vec3 q = from + way * s;
      float level = .75 + .75 * fbm(vec3(q.xz * .42 + time * .05, 1.));
      clear *= exp(-2.6 * smoothstep(level + .42, level - .45, q.y) * min(far, 26.) / 46.);
    }
    c = mix(mix(vec3(.8, .8, .86), vec3(1., .88, .76), smoothstep(-.3, .1, way.y)), c, clear);
  }
  return c;
}
`,
  },
});
