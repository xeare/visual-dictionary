import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Volumetric fog',
  summary: 'Fog that light shines through',
  meaning:
    'Fog treated as real stuff in the air, so lamps make glowing cones in it and objects cast shadows through it. Plain fog only tints things by distance.',
  ask: 'Use volumetric fog: let lights glow and cast visible beams inside it, let objects block that light, and vary the density slightly so it drifts.',
  right: ['Lamps have glowing cones', 'Dark gaps in the fog behind objects'],
  wrong: ['Fog that stays the same gray next to a bright lamp', 'Hard, solid-looking cones'],
  searches:
    'light beams mist street lamp glow cone foggy night silent hill horror thick air smoke atmosphere headlights',
  confusedWith: ['height-fog', 'god-rays', 'distance-fog', 'light-beam', 'sandstorm'],
  order: 30,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
float lampPost(vec3 p) {
  float d = capsule(p, vec3(0.), vec3(0., 2.6, 0.), .035);
  d = min(d, capsule(p, vec3(0., 2.6, 0.), vec3(.42, 2.72, 0.), .028));
  return min(d, box(p - vec3(.5, 2.68, 0.), vec3(.15, .035, .08), .02));
}
float map(vec3 p) {
  float d = min(p.y, min(lampPost(p - vec3(-1.45, 0., .3)), min(lampPost(p - vec3(-1.45, 0., -3.6)), lampPost(p - vec3(-1.45, 0., -8.)))));
  // Someone in a hat and coat
  vec3 q = p - vec3(-.52, 0., .3);
  float body = max(length(q.xz) - .13 - (1. - q.y) * .13, max(q.y - 1.02, .12 - q.y)) * .9;
  body = min(body, min(length(q - vec3(0., 1.2, 0.)) - .115, min(cylinder(q - vec3(0., 1.28, 0.), .2, .01), cylinder(q - vec3(0., 1.35, 0.), .11, .07))));
  body = min(body, min(capsule(q, vec3(-.07, 0., 0.), vec3(-.06, .3, 0.), .05), capsule(q, vec3(.08, 0., 0.), vec3(.06, .3, 0.), .05)));
  d = min(d, body);
  return min(d, box(p - vec3(2.6, 0., -2.), vec3(.4, .12, 12.), .02));
}
float cone_(vec3 q, vec3 lamp) { vec3 d = q - lamp; float r = length(d); return smoothstep(.72, .9, -d.y / r) / (.35 + r * r * .4); }
// How much light gets from a lamp to a point in the air, past whoever is in between
float reaches(vec3 q, vec3 lamp) {
  vec3 way = lamp - q;
  float far = length(way), seen = 1.;
  way /= far;
  for (int i = zero; i < 16; i++) {
    float t = (float(i) + .5) / 16. * max(far - .35, 0.);
    seen = min(seen, smoothstep(-.03, .05, map(q + way * t)));
  }
  return seen;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(.35, 1.3, 5.2), way = ray(p, from, vec3(.1, 1.35, 0.), 2.);
  float t = march(from, way, 24.), far = t < 0. ? 24. : t;
  vec3 warm = vec3(1.5, .92, .42), c = vec3(.012, .017, .035);
  vec3 lamps[3] = vec3[3](vec3(-.95, 2.62, .3), vec3(-.95, 2.62, -3.6), vec3(-.95, 2.62, -8.));
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at), color = at.y < .01 ? vec3(.12, .13, .15) * (.8 + .3 * noise(at.xz * 12.)) : vec3(.05, .055, .07);
    c = color * vec3(.2, .28, .5) * (.6 + .4 * n.y);
    for (int i = 0; i < 3; i++) { vec3 to = normalize(lamps[i] - at); c += color * warm * 3.2 * max(dot(n, to), 0.) * cone_(at, lamps[i]) * shadow(at + n * .01, to, .06); }
  }
  // Plain fog tints by distance; the real thing carries the light
  vec3 gray = vec3(.05, .065, .1);
  vec3 plainFog = mix(gray, c, exp(-far * .1));
  float clear = 1.;
  vec3 glow = vec3(0.);
  const int steps = 44;
  for (int i = zero; i < steps; i++) {
    float len = min(far, 16.) / float(steps);
    vec3 q = from + way * (float(i) + hash(p * 91.)) * len;
    float thick = .13 * (.55 + .9 * fbm(q * .9 + vec3(time * .14, 0., time * .08)));
    vec3 light = gray * .8;
    for (int k = 0; k < 3; k++) {
      float beam = cone_(q, lamps[k]);
      if (beam > .01 && k == 0) beam *= reaches(q, lamps[0]);
      light += warm * 3.4 * beam;
    }
    glow += clear * light * thick * len * 1.7;
    clear *= exp(-thick * len);
  }
  c = mix(plainFog, c * clear + glow, on);
  for (int i = 0; i < 3; i++) if (t < 0. || length(lamps[i] - from) < far + .3) c += warm * 3. * smoothstep(.075, .03, length(cross(way, lamps[i] - vec3(0., .02, 0.) - from)));
  return c;
}
`,
  },
});
