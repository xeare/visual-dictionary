import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Moss',
  summary: 'Green growth on damp stone',
  meaning:
    'Moss grows on top of old stone, in cracks and on the shaded side. It says that a place is old and damp without a word of explanation.',
  ask: 'Add moss: grow soft green patches on upward faces, in cracks and near the ground, with uneven edges, leaving exposed stone bare.',
  right: ['Thick on tops and in cracks', 'Soft, uneven edges'],
  wrong: ['A flat green tint over the whole stone', 'Moss hanging on clean vertical faces'],
  searches:
    'overgrown ruins old ancient stone green plants forest damp abandoned temple rock nature reclaimed aged',
  confusedWith: ['grime', 'snow-cover', 'material-blending', 'patina', 'tree-bark', 'mycelium', 'barnacles'],
  order: 240,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float stones(vec3 p) {
  float d = 1e3;
  p.xz *= turn(.35);
  // A ruined arch: two pillars of blocks, and what is left of the top
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    vec3 wobble = .05 * vec3(sin(f * 7.), 0., cos(f * 5.));
    d = min(d, box(p - vec3(-.72, .22 + f * .4, 0.) - wobble, vec3(.27, .185, .27), .04));
    if (i < 3) d = min(d, box(p - vec3(.72, .22 + f * .4, 0.) + wobble, vec3(.27, .185, .27), .04));
  }
  vec3 q = p - vec3(-.32, 1.82, 0.);
  q.xy *= turn(-.06);
  d = min(d, box(q, vec3(.72, .17, .3), .04));
  q = p - vec3(.35, .16, .62);
  q.xz *= turn(.7);
  return min(d, box(q, vec3(.3, .16, .2), .04));
}
float growth(vec3 p) { return fbm(p * 3.1 + 2.); }
float map(vec3 p) {
  float d = stones(p) + .02 * noise(p * 9.);
  return min(d * .9, p.y - .03 * noise(p.xz * 6.));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.85, 5.4), way = ray(p, from, vec3(0., .98, 0.), 3.7), light = normalize(vec3(-.5, .85, .55));
  float t = march(from, way, 14.);
  vec3 mist = mix(vec3(.36, .45, .4), vec3(.2, .3, .28), p.y * .5 + .5);
  if (t < 0.) return mist;
  vec3 at = from + way * t, n = normalAt(at);
  float open = occlusion(at, n), seen = shadow(at + n * .01, light, .15), grows = growth(at);
  bool ground = at.y < .035 && stones(at) > .03;
  vec3 c = ground ? vec3(.15, .13, .09) * (.7 + .6 * noise(at.xz * 20.)) : vec3(.42, .41, .4) * (.7 + .6 * fbm(at * 6.));
  float cover = smoothstep(.5, .62, grows * .75 + .42 * n.y + .32 * (1. - open) + .2 * smoothstep(.5, 0., at.y)) * on;
  if (ground) cover *= smoothstep(.34, .05, stones(at));
  float fuzz = noise(at * 45.);
  c = mix(c, mix(vec3(.05, .13, .015), vec3(.26, .42, .05), fuzz), cover);
  n = normalize(n + cover * .7 * (vec3(noise(at * 30.), noise(at * 30. + 9.), noise(at * 30. + 19.)) - .5));
  c *= vec3(1.25, 1.15, .95) * max(dot(n, light), 0.) * seen + vec3(.34, .4, .42) * (.55 + .45 * n.y) * open;
  return mix(c, mist, smoothstep(4.5, 13., t));
}
`,
  },
});
