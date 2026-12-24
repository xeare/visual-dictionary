import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Radial composition',
  summary: 'Everything points at one center',
  meaning:
    'Things are arranged in rings around one point, like spokes of a wheel or petals of a flower, all pointing in or out. The eye is pulled straight to the middle.',
  ask: 'Use a radial composition: arrange the elements in rings around one center point, all pointing at it like wheel spokes, with the most important thing in the middle.',
  right: ['Every element points at the same spot', 'The middle holds the most important thing'],
  wrong: [
    'Things scattered in all directions',
    'Only left and right match (that is symmetry)',
    'The picture smears outward (that is radial blur)',
  ],
  searches:
    'circular circle arrangement wheel spokes mandala petals sunburst ring around center middle rose window round layout converge',
  confusedWith: ['symmetry', 'leading-lines', 'radial-blur', 'golden-spiral', 'hub-and-spoke'],
  order: 17,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
// A fish swimming toward +x.
float fish(vec2 q, float s) {
  q /= s;
  float body = length(vec2(q.x, abs(q.y) + .55)) - 1.;
  vec2 t = q - vec2(-.78, 0.);
  float tail = max(abs(t.y) + t.x * .9 - .06, -t.x - .42);
  return min(body, tail) * s;
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.0, .2, .3), vec3(.02, .42, .48), smoothstep(1.3, 0., length(p)));
  vec3 paint = vec3(0.);
  float all = 0.;
  for (int i = 0; i < 20; i++) {
    float f = float(i), outer = step(8., f), n = mix(8., 12., outer), k = f - 8. * outer;
    float a = (k + .5 * outer) / n * 2. * PI;
    vec2 ringed = vec2(cos(a), sin(a)) * mix(.42, .8, outer);
    vec2 loose = vec2(-.96 + mod(f, 5.) * .48, .72 - floor(f / 5.) * .48) + .26 * (vec2(hash(vec2(f, 1.)), hash(vec2(f, 2.))) - .5);
    float head = mix(hash(vec2(f, 3.)) * 6.28, a + PI, on);
    vec2 q = p - mix(loose, ringed, on);
    q = vec2(q.x * cos(head) + q.y * sin(head), -q.x * sin(head) + q.y * cos(head));
    float d = fish(q, .165), m = fill(d);
    vec3 tint = outer > .5 ? vec3(1., .33, .05) : vec3(1., .72, .12);
    tint = mix(tint, vec3(1.), fill(abs(q.x - .02) - .02) * .8);
    c = mix(c, vec3(0., .1, .15), fill(fish(q + vec2(.0, .0), .19)) * .35);
    c = mix(c, tint, m);
    c = mix(c, vec3(.02), fill(length(q - vec2(.085, .012)) - .012));
  }
  // What they gather around
  float pearl = length(p) - .13;
  c = mix(c, vec3(.9, .95, 1.), fill(pearl));
  return mix(c, vec3(1.), fill(length(p - vec2(-.04, .045)) - .03));
}
`,
  },
});
