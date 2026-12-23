import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'One-point perspective',
  summary: 'All lines meet at one point',
  meaning:
    'The camera looks straight down a hall, street or tunnel, so every edge running away from you meets at a single vanishing point. It feels deep, formal and a little uneasy, and pulls the eye to that point.',
  ask: 'Frame it in one-point perspective: camera level, centered, looking straight down the space, so floor, wall and ceiling edges all meet at one point, with the subject there. Do not angle the camera.',
  right: [
    'Floor, walls and ceiling all aim at one spot',
    'Edges facing you stay perfectly level and upright',
  ],
  wrong: [
    'The camera turned a little, so the lines miss the subject',
    'A tilted horizon (that is a tilted camera)',
  ],
  searches:
    'vanishing point hallway corridor kubrick wes anderson street tunnel converge converging lines depth straight centered 1 point perspective',
  confusedWith: ['leading-lines', 'symmetry', 'isometric', 'focal-length'],
  order: 13,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float hero(vec3 p) { p -= vec3(0., 0., -13.); return min(capsule(p, vec3(0., .4, 0.), vec3(0., 1.15, 0.), .34), length(p - vec3(0., 1.85, 0.)) - .32); }
float map(vec3 p) {
  float walls = min(min(p.y, 3.6 - p.y), min(2.6 - abs(p.x), p.z + 16.));
  vec3 q = vec3(abs(p.x) - 2.1, p.y, mod(p.z, 2.4) - 1.2);
  float posts = min(length(q.xz) - .26, box(q - vec3(0., 0., 0.), vec3(.38, .22, .38), .02));
  float beams = box(vec2(p.y - 3.6, q.z), vec2(.28, .22), .02);
  return min(min(walls, min(posts, beams)), hero(p));
}
vec3 picture(vec2 p) {
  vec3 from = mix(vec3(-1.15, 1.15, 5.), vec3(0., 1.7, 5.), on), at = mix(vec3(1.1, 1.6, -4.), vec3(0., 1.7, -13.), on);
  vec3 way = ray(p, from, at, 1.75);
  float t = march(from, way, 40.);
  if (t < 0.) return vec3(1., .85, .6);
  vec3 q = from + way * t, n = normalAt(q), c = vec3(.72, .62, .72);
  if (hero(q) < .02) c = vec3(.95, .6, .05);
  else if (q.y < .02) {
    c = mix(vec3(.2, .08, .2), vec3(.75, .68, .74), mod(floor(q.x / .65 + .5) + floor(q.z / .65), 2.));
    c = mix(c, vec3(.75, .03, .06), step(abs(q.x), .6));
  } else if (q.z < -15.9) c = vec3(1., .82, .5) * 1.4;
  float near_ = exp(-max(q.z + 15., 0.) * .1);
  vec3 lit = vec3(.34, .28, .42) + vec3(1., .75, .45) * near_ * (.6 + .5 * max(-n.z, 0.)) + .35 * max(dot(n, normalize(vec3(.1, .6, .8))), 0.);
  return c * lit * mix(.35, 1., occlusion(q, n));
}
`,
  },
});
