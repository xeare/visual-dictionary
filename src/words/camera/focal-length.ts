import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Focal length',
  summary: 'How close the background feels',
  meaning:
    'How narrow the camera sees. A long lens from far away makes the background look huge and close behind the subject. A wide lens up close makes it look small and distant.',
  ask: 'Use a long focal length: move the camera far back and narrow the field of view, so the subject stays the same size and the background looms close.',
  right: ['The subject keeps its size', 'The background looks bigger and flatter'],
  wrong: ['Only zooming in, so the subject grows too', 'Faces stretched like in a door peephole'],
  searches:
    'zoom telephoto wide angle fov field of view lens mm background compression flat big mountain portrait camera distance',
  confusedWith: [
    'dolly-zoom',
    'isometric',
    'lens-distortion',
    'fill-the-frame',
    'one-point-perspective',
    'first-person',
    'aim-down-sights',
  ],
  order: 100,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float person(vec3 p) {
  float d = max(length(p.xz * vec2(1., 1.35)) - .15 - (1.35 - p.y) * .1, max(p.y - 1.38, .42 - p.y)) * .85;
  d = min(d, min(capsule(p, vec3(-.1, .06, 0.), vec3(-.08, .5, 0.), .065), capsule(p, vec3(.1, .06, 0.), vec3(.08, .5, 0.), .065)));
  d = min(d, length(p - vec3(0., 1.6, 0.)) - .15);
  d = min(d, min(cylinder(p - vec3(0., 1.69, 0.), .27, .012), cylinder(p - vec3(0., 1.77, 0.), .15, .07)) - .01);
  return min(d, box(p - vec3(.34, .5, 0.), vec3(.12, .2, .2), .03));
}
float poles(vec3 p) {
  float z = clamp(floor(p.z / 9. + .5), -6., -1.) * 9.;
  vec3 q = p - vec3(2.5, 0., z);
  return min(capsule(q, vec3(0.), vec3(0., 5.2, 0.), .1), min(box(q - vec3(0., 4.6, 0.), vec3(.95, .06, .06), 0.), box(q - vec3(0., 4., 0.), vec3(.7, .06, .06), 0.)));
}
float map(vec3 p) { return min(min(p.y, person(p)), poles(p)); }
vec3 picture(vec2 p) {
  float back = mix(3.4, 9., on);
  vec3 from = vec3(mix(.12, .35, on), mix(1.25, 1.5, on), back), way = ray(p, from, vec3(.1, 1.12, 0.), back / 1.42);
  vec3 sky = mix(vec3(1., .72, .5), vec3(.3, .5, .74), smoothstep(-.02, .5, p.y * .5 + .1)), c = sky;
  // Mountains 130 away, 21 tall
  float t = (-130. - from.z) / way.z;
  vec2 m = (from + way * t).xy;
  float ridge = 21. * (1. - abs(m.x - 3.) / 34.) + 3. * (fbm(vec2(m.x * .16, 2.)) - .5), ridge2 = 12. * (1. - abs(m.x + 24.) / 30.) + 3. * (fbm(vec2(m.x * .2, 7.)) - .5);
  float rock = fbm(vec2(m.x * .2 + m.y * .12, m.y * .13));
  if (m.y < ridge2) c = mix(vec3(.38, .36, .5), vec3(.55, .48, .56), rock);
  if (m.y < ridge) c = mix(mix(vec3(.22, .22, .36), vec3(.52, .42, .46), smoothstep(-6., 6., 4. - m.x + 9. * (rock - .5))), vec3(.95, .88, .86), smoothstep(11., 13., m.y + 6. * (rock - .5)));
  float hit = -1.;
  float s = max(back - 3.5, 0.);
  for (int i = zero; i < 150; i++) {
    float d = map(from + way * s);
    if (d < .0002 * s + .0008) { hit = s; break; }
    s += d * .95;
    if (s > back + 75.) break;
  }
  if (hit > 0.) {
    vec3 at = from + way * hit, n = normalAt(at), light = normalize(vec3(-.7, .5, .45));
    vec3 color;
    if (person(at) < .02) color = at.y > 1.66 ? vec3(.3, .16, .07) : at.y > 1.45 ? vec3(.75, .47, .32) : at.x > .22 && at.y < .75 ? vec3(.45, .22, .08) : vec3(.72, .08, .05);
    else if (poles(at) < .03) color = vec3(.17, .1, .07);
    else { color = mix(vec3(.55, .42, .2), vec3(.7, .55, .28), noise(at.xz * vec2(1.5, .7))); if (abs(at.x) < 1.35) color = vec3(.3, .28, .28); if (abs(at.x) < .06 && fract(at.z * .28) < .5) color = vec3(.85, .8, .7); }
    c = color * (vec3(1.25, .95, .7) * max(dot(n, light), 0.) * (at.z > -4. ? shadow(at + n * .02, light, .08) : 1.) + vec3(.3, .34, .45));
    c = mix(c, vec3(.75, .62, .58), smoothstep(5., 75., -at.z) * .7);
  }
  return c;
}
`,
  },
});
