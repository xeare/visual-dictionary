import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Contact shadows',
  summary: 'Thin dark line under objects',
  meaning:
    'A small, tight shadow exactly where an object touches the ground. It is what stops cups, feet and rocks from looking like they hover.',
  ask: 'Add contact shadows: a thin, dark shadow right where each object touches the surface, fading out within a few centimeters.',
  right: ['Darkest exactly at the touching line', 'Objects look firmly planted'],
  wrong: ['A gap between object and shadow', 'A wide dark blob around the object'],
  searches: 'floating hovering feet ground objects touch grounded peter panning small shadow under planted',
  confusedWith: ['ambient-occlusion', 'hard-shadows', 'foot-placement', 'blob-shadow', 'peter-panning'],
  order: 250,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float mug(vec3 p) {
  float d = max(abs(length(p.xz) - .4) - .035, abs(p.y - .5) - .46);
  d = min(d, cylinder(p - vec3(0., .1, 0.), .39, .04));
  vec3 q = p - vec3(.43, .52, 0.);
  return min(d, length(vec2(length(q.xy * vec2(1., .8)) - .2, q.z)) - .05) ;
}
float things(vec3 p) {
  float d = mug(p - vec3(-.55, 0., 0.));
  vec3 q = p - vec3(.72, .27, .25);
  d = min(d, length(q) - .27);
  q = p - vec3(.62, .09, -.55);
  q.xz *= turn(.5);
  d = min(d, box(q, vec3(.5, .09, .32), .02));
  return min(d, capsule(p, vec3(-.35, .045, .95), vec3(.45, .045, .78), .045));
}
float map(vec3 p) { return min(things(p), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.3, 5.2), way = ray(p, from, vec3(.05, .36, .1), 3.9), light = normalize(vec3(-.35, .9, .5));
  float t = march(from, way, 20.);
  vec3 at = from + way * t, n = normalAt(at);
  if (at.y < things(at)) {
    float grain = noise(vec2(at.x * 2.4, at.z * 26.)) * .6 + noise(vec2(at.x * 6., at.z * 70.)) * .4;
    vec3 c = mix(vec3(.5, .29, .14), vec3(.68, .44, .23), grain) * (step(.012, abs(fract(at.z * .9) - .5)) * .3 + .7);
    float near = things(at);
    float seen = shadow(at, light, .14);
    return c * mix(1., mix(.12, 1., smoothstep(-.01, .16, near)) * mix(.62, 1., seen), on);
  }
  vec3 color = mug(at - vec3(-.55, 0., 0.)) < .01 ? vec3(.85, .85, .82) : at.z > .6 && at.y < .1 ? vec3(.95, .6, .05) : at.y < .19 && at.z < 0. ? vec3(.1, .25, .5) : vec3(.75, .12, .08);
  if (length(at.xz - vec2(-.55, 0.)) < .37 && at.y > .1 && n.y > .5 && at.y < .9) color = vec3(.12, .05, .02);
  return shine(n, way, light, color, 0., .4) * .85 + color * (.3 + .16 * n.y);
}
`,
  },
});
