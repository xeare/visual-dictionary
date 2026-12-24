import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Leather grain',
  summary: 'Pebbled skin with fine grooves',
  meaning:
    'Real leather is animal skin, so its surface is covered in small, uneven, rounded pebbles with fine grooves between them. Tight areas look smoother and bent areas crease. It has a soft, uneven shine.',
  ask: 'Add leather grain: small, irregular, rounded pebbles separated by thin dark grooves, varying in size, with a soft satin shine. Do not use a regular bump pattern or make it glossy like plastic.',
  right: ['Uneven pebbles that fit together', 'Soft shine broken up by the grooves'],
  wrong: [
    'Smooth brown that could be plastic',
    'Overlapping plates (those are scales)',
    'Identical dots in rows',
  ],
  searches:
    'leather sofa jacket football basketball wallet saddle hide cowhide skin texture pebbled bumpy brown boots bag armor plastic looking',
  confusedWith: ['scales', 'normal-map', 'roughness', 'chitin', 'wrinkled-skin'],
  order: 76,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.17, .33, .1);
vec3 local(vec3 p) { p.y -= .72; p.xz *= turn(-.32); p.xy *= turn(.1); p.yz *= turn(-.75); return p; }
float profile(float x) { return sqrt(max(1.77 - x * x, 0.)) - .61; }
float ball(vec3 q) { return length(vec2(length(q.yz) + .61, q.x)) - 1.33; }
float laces(vec3 q) {
  float high = profile(q.x) + .005, k = clamp(floor(q.x / .115 + .5), -3., 3.) * .115;
  float bars = capsule(q, vec3(k, high, -.1), vec3(k, high, .1), .026);
  return min(bars, max(length(vec2(q.y - high, q.z)) - .026, abs(q.x) - .4));
}
float shape(vec3 p) { vec3 q = local(p); return min(ball(q), laces(q)) * .85; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (laces(q) < .004) return Material(vec3(.85, .82, .75), 0., .6, vec3(0.), 0., 1.);
  float seam = smoothstep(.014, .006, min(abs(q.y), abs(q.z)));
  float stripe = smoothstep(.012, 0., abs(abs(q.x) - .72) - .055);
  Cell c = cells(p * 24.);
  vec3 out_ = -c.toward + n * dot(n, c.toward);
  n = normalize(n + on * out_ * .6);
  float groove = smoothstep(.13, .0, c.edge);
  vec3 hide = vec3(.34, .105, .035) * mix(1., .8 + .4 * hash(c.id), on);
  hide = mix(hide, vec3(.8, .77, .7), stripe) * (1. - .7 * on * groove) * (1. - .8 * seam);
  return Material(hide, 0., .42, vec3(0.), 0., 1.);
}
`),
  },
});
