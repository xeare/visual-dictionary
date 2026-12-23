import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pools of light',
  summary: 'Separate lit patches, dark between',
  meaning:
    'Several lamps each light only their own patch, and the space between stays dark. The patches pull you from one to the next and make the gaps feel risky.',
  ask: 'Light the path with pools of light: a row of lamps that each brighten a separate patch, with clearly dark gaps between them. Do not light the whole path evenly.',
  right: ['Dark gaps you can count between the patches', 'The patches lead along the way'],
  wrong: ['Patches that merge into even light', 'One single lit spot (that is a spot light)'],
  searches:
    'street lamps corridor patches islands of light hallway stealth hide in shadows path guiding player light and dark rhythm',
  confusedWith: ['spot-light', 'gobo', 'practical-lights', 'light-falloff'],
  order: 155,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float person(vec3 p) {
  p -= vec3(-.15, 0., -1.9);
  float d = capsule(p, vec3(0., .55, 0.), vec3(0., .95, 0.), .19);
  d = min(d, length(p - vec3(0., 1.36, 0.)) - .19);
  vec3 s = vec3(abs(p.x), p.yz);
  d = min(d, capsule(s, vec3(.09, .08, 0.), vec3(.09, .5, 0.), .075));
  return min(d, capsule(s, vec3(.2, .95, 0.), vec3(.29, .55, .05), .055));
}
vec3 nearestLamp(vec3 p) { return vec3(0., 2.75, 1.5 - 3.4 * clamp(floor((1.5 - p.z) / 3.4 + .5), 0., 4.)); }
float map(vec3 p) {
  vec3 q = p - nearestLamp(p);
  float d = min(p.y, 1.75 - abs(p.x));
  d = min(d, box(vec3(abs(p.x) - 1.72, p.y - .15, p.z), vec3(.08, .15, 99.), .02));
  d = min(d, max(cone(q, .34, .26), -q.y) * .8);
  d = min(d, capsule(q, vec3(0., .2, 0.), vec3(0., 3., 0.), .018));
  return min(min(d, person(p)), p.z + 15.);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 3.7, 8.2), way = ray(p, from, vec3(0., .75, -1.6), 2.9);
  float t = march(from, way, 40.);
  if (t < 0.) return vec3(0.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.2, .5, .42);
  if (person(at) < .01) color = vec3(.95, .42, .08);
  else if (at.y < .01) color = vec3(.35, .5, .42) * (.8 + .2 * mod(floor(at.x * 1.143 + .5) + floor(at.z * 1.143), 2.));
  else if (at.y > 2.7 && abs(at.x) < .5) color = vec3(.12);
  vec3 lamp = nearestLamp(at), to = normalize(lamp - at);
  float inside = smoothstep(.885, .955, to.y), seen = person(at) < .01 ? 1. : shadow(at + n * .02, normalize(lamp - vec3(0., .1, 0.) - at), .08);
  seen = at.y < 2.7 ? max(seen, step(1.2, abs(at.x))) : 1.;
  vec3 pools = vec3(1.5, 1.35, .85) * inside * seen * (.15 + .85 * max(dot(n, to), 0.)) + vec3(.02, .03, .045);
  vec3 flat_ = vec3(.4, .4, .33) * (.72 + .28 * n.y) * mix(.6, 1., occlusion(at, n));
  vec3 c = color * mix(flat_, pools, on);
  float bulb = 9.;
  for (int i = 0; i < 5; i++) bulb = min(bulb, length(cross(way, vec3(0., 2.72, 1.5 - 3.4 * float(i)) - from)));
  return c + vec3(1., .85, .5) * smoothstep(.15, .1, bulb);
}
`,
  },
});
