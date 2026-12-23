import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Low-key lighting',
  summary: 'Mostly dark, only parts lit',
  meaning:
    'One lamp does nearly all the work and almost nothing softens the shadows. Most of the picture stays dark and only parts of the subject come out of it. Painters call it chiaroscuro.',
  ask: 'Use low-key lighting: one strong lamp from the side, about 8 times brighter than the fill, and a dark background. Do not light everything evenly, but keep the important shape readable.',
  right: ['Most of the picture is dark', 'One side of the subject clearly lit'],
  wrong: [
    'Even light with no mystery',
    'So dark that the subject is lost',
    'A completely black subject (that is a silhouette)',
  ],
  searches:
    'dark moody dramatic noir film noir chiaroscuro caravaggio mystery thriller horror shadowy one lamp high contrast gloomy',
  confusedWith: ['high-key-lighting', 'silhouette', 'split-lighting', 'value-contrast'],
  order: 212,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float jug(vec3 p) {
  float d = length((p - vec3(0., .55, 0.)) * vec3(1., .88, 1.)) - .5;
  d = blend(d, cylinder(p - vec3(0., 1.14, 0.), .17, .2), .22);
  d = min(d, ring(p - vec3(0., 1.35, 0.), .19, .045));
  vec3 q = p - vec3(.42, .95, 0.);
  return min(d, length(vec2(length(q.xy) - .25, q.z)) - .05);
}
float apple(vec3 p, float r) {
  float d = length(vec2(length(p.xz) - r * .3, p.y - r * .88)) - r * .72;
  return min(d, capsule(p, vec3(0., r * 1.2, 0.), vec3(r * .15, r * 1.9, 0.), .022));
}
float fruit(vec3 p) { return min(apple(p - vec3(.62, 0., .5), .33), apple(p - vec3(1.22, 0., .1), .3)); }
float table(vec3 p) { return box(p - vec3(0., -.3, 0.), vec3(2.1, .3, 1.1), .03); }
float map(vec3 p) { return min(min(min(jug(p - vec3(-.4, 0., -.1)), fruit(p)), table(p)), p.z + 2.2); }
vec3 picture(vec2 p) {
  vec3 from = vec3(.15, 1.5, 6.), way = ray(p, from, vec3(.2, .62, 0.), 4.5), light = normalize(vec3(-1., .5, .06));
  float t = march(from, way, 20.);
  if (t < 0.) return vec3(0.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.42, .3, .2);
  float gloss = .7;
  if (at.z > -2.1) {
    if (table(at) < .004) { color = vec3(.42, .2, .09) * (.75 + .5 * noise(at.xz * vec2(1.5, 16.))); gloss = .5; }
    else if (fruit(at) < .004) { color = at.x < .95 ? vec3(.75, .06, .03) : vec3(.85, .42, .04); gloss = .3; }
    else { color = vec3(.1, .34, .36); gloss = .25; }
  }
  float seen = shadow(at + n * .01, light, .06), open = occlusion(at, n);
  float reach = at.z < -2.1 ? mix(1., .0, on) : mix(1., smoothstep(1.7, .2, length(at.xz - vec2(-.1, .1))), on);
  vec3 key = shine(n, way, light, color, 0., gloss) * seen * reach * vec3(1., .88, .7);
  vec3 even_ = color * (.8 + .2 * n.y) * mix(.6, 1., open);
  return mix(key * .35 + even_ * .62, key * 1.9 + even_ * .014, on);
}
`,
  },
});
