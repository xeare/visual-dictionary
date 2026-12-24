import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Subsurface scattering',
  summary: 'Light glows through soft material',
  meaning:
    'Light enters the surface, bounces around inside and comes out nearby. It makes wax, skin, milk and grapes look soft instead of like painted stone.',
  ask: 'Add subsurface scattering: let light soak in and bleed out nearby, so thin parts glow warmly and shadow edges turn soft and reddish.',
  right: ['Thin parts glow when lit from behind', 'Shadow edges are soft and warm'],
  wrong: [
    'The whole thing glowing evenly (that is emissive)',
    'Seeing objects through it (that is transmission)',
  ],
  searches:
    'skin wax candle soft flesh ears glow milk jelly jade marble plastic skin fake skin sss translucent waxy',
  confusedWith: [
    'translucency',
    'transmission',
    'emissive',
    'marble-veining',
    'opalescence',
    'wax-drips',
    'slime',
  ],
  order: 90,
  picture: {
    kind: 'painted',
    still: 0.4,
    glsl: /* glsl */ `
float top(vec3 p) { return 1.02 + .07 * sin(atan(p.z, p.x) * 2. + 1.) + .03 * sin(atan(p.z, p.x) * 5.); }
float wax(vec3 p) {
  float body = max(length(p.xz) - .46 - .02 * noise(p * vec3(6., 2., 6.)), p.y - top(p));
  body = max(body, -(length((p - vec3(0., 1.16, 0.)) * vec3(1., 1.25, 1.)) - .36));
  float drip = min(capsule(p, vec3(.42, 1., .2), vec3(.45, .5, .22), .06), capsule(p, vec3(-.25, 1., .4), vec3(-.27, .68, .43), .055));
  return blend(body, blend(drip, length(p - vec3(.45, .47, .22)) - .085, .06), .07) * .8;
}
float map(vec3 p) { return min(wax(p), min(p.y, capsule(p, vec3(0., .8, 0.), vec3(.01, 1.06, 0.), .014))); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.75, 4.4), way = ray(p, from, vec3(0., .72, 0.), 3.7), flame = vec3(0., 1.22, 0.);
  float t = march(from, way, 20.), flicker = 1. + .05 * sin(time * 9.) + .04 * sin(time * 23.);
  vec3 c = vec3(.012, .014, .03);
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at), toFlame = flame - at;
    float far2 = dot(toFlame, toFlame), lit = max(dot(n, normalize(toFlame)), 0.) / (far2 + .12) * flicker;
    vec3 side = normalize(vec3(-.7, .5, .6));
    if (at.y < wax(at)) c = vec3(.13, .06, .035) * (.25 + .5 * shadow(at, side, .2)) * occlusion(at, n) + vec3(.2, .08, .02) * lit * .6;
    else if (wax(at) < .01) {
      vec3 base = vec3(.8, .62, .42);
      c = base * (.16 + .3 * max(dot(n, side), 0.)) * mix(.5, 1., occlusion(at, n)) + base * vec3(1., .6, .25) * lit * .42;
      float inside = exp(-max(length(at - flame) - .25, 0.) * 3.4);
      c += on * vec3(1.9, .62, .12) * inside * flicker + on * vec3(.4, .06, .01) * exp(-length(at - flame) * 1.4);
    } else c = vec3(.02);
  }
  vec2 q = p - vec2(0., .62);
  q.x += .02 * sin(time * 7. + p.y * 9.) * smoothstep(-.1, .3, q.y);
  float tongue = length(q * vec2(1. + 1.5 * smoothstep(-.1, .35, q.y), .52)) - .085;
  c += vec3(3.4, 1.7, .45) * smoothstep(.02, -.03, tongue) * flicker;
  return c + vec3(.5, .2, .05) * exp(-length(q) * 5.) * flicker * .8;
}
`,
  },
});
