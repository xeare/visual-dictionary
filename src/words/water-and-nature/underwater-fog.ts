import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Underwater fog',
  summary: 'Everything fades into blue',
  meaning:
    'Water swallows light quickly, red first. Things a few meters away turn blue-green and vanish, and it gets darker the deeper you go.',
  ask: 'Add underwater fog: fade objects into blue-green over a short distance, remove reds first, darken with depth, and add soft light shafts near the surface.',
  right: ['Far things vanish into blue', 'Reds look gray-brown at a distance'],
  wrong: ['A see-through blue tint over a clear view', 'The same visibility as on land'],
  searches:
    'underwater diving ocean murky blue submarine visibility deep sea swimming fish coral dark depths',
  confusedWith: ['distance-fog', 'water-depth-color', 'caustics'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
float seabed(vec2 p) { return .3 * noise(p * .7) + .06 * noise(p * 3.); }
float coral(vec3 p) {
  vec2 cell = floor(p.xz / 1.7), f = p.xz - (cell + .5 + .55 * (vec2(hash(cell), hash(cell + 4.)) - .5)) * 1.7;
  float kind = hash(cell + 7.), y = p.y - seabed(p.xz - f), d;
  if (kind < .3) d = length(vec3(f.x, y - .2, f.y)) - .33 + .035 * sin(f.x * 30.) * sin(f.y * 30.);
  else if (kind < .75) {
    d = 1e3;
    for (int i = 0; i < 5; i++) { float a = float(i) * 1.26 + kind * 9.; d = min(d, capsule(vec3(f.x, y, f.y), vec3(0.), vec3(cos(a) * .32, .65 + .3 * sin(a * 3.), sin(a) * .32), .055)); }
  } else d = 1.;
  return d * .7;
}
float map(vec3 p) { return min((p.y - seabed(p.xz)) * .75, coral(p)); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.25, 4.), way = ray(p, from, vec3(0., .72, -2.), 1.65), light = normalize(vec3(-.3, 1., .3));
  float t = march(from, way, 26.);
  vec3 water = mix(vec3(.004, .07, .13), vec3(.05, .42, .5), smoothstep(-.35, .55, way.y));
  vec3 c = mix(vec3(.45, .72, .82), vec3(.7, .88, .92), way.y), at = from + way * t;
  if (t > 0.) {
    vec3 n = normalAt(at);
    vec2 cell = floor(at.xz / 1.7);
    c = coral(at) < .008 ? .5 + .5 * cos(6.28 * (hash(cell + 2.) * .4 - .06 + vec3(0., .36, .55))) : vec3(.8, .68, .48) * (.85 + .25 * noise(at.xz * 14.));
    if (coral(at) < .008) c = mix(c, vec3(.9, .15, .1), .55);
    c *= .95 * max(dot(n, light), 0.) + .4;
  }
  // A shoal of fish at different distances
  for (int i = 0; i < 12; i++) {
    float f = float(i), z = 2.2 + f * .95;
    vec2 at2 = vec2(-1.1 + 2.3 * hash(vec2(f, 1.)) + .08 * sin(time + f), .12 + .62 * hash(vec2(f, 2.))), q = (p - at2) * z * .75;
    q.y += .02 * sin(time * 6. + f * 3. + q.x * 12.);
    float fish = min(length(q * vec2(1., 2.1)) - .16, max(abs(q.y) - (q.x - .1) * .8, q.x - .27));
    if (fish < 0. && (t < 0. || z < t)) { c = mix(vec3(1., .42, .03), vec3(.95), step(.5, fract(q.x * 6.))); if (length(q - vec2(-.09, .02)) < .015) c = vec3(0.); t = z; }
  }
  if (on < .5) return c;
  float far = t < 0. ? 30. : t;
  c = c * exp(-far * vec3(.52, .17, .13)) + water * (1. - exp(-far * vec3(.24, .22, .2)));
  float shaft = fbm(vec2((p.x + p.y * .35) * 3.4 + time * .1, 2.)) ;
  return c + vec3(.16, .42, .42) * smoothstep(.45, .75, shaft) * smoothstep(-.5, 1., p.y) * .55;
}
`,
  },
});
