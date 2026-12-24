import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Emissive mask',
  summary: 'Only chosen parts give off light',
  meaning:
    'A black and white picture that says which parts of an object glow. White areas, such as eyes, windows or screens, give off light; black areas stay ordinary and dark. One object can have both.',
  ask: 'Use an emissive mask: let only the eyes, screen and thin seams give off light, with crisp borders, and keep the rest of the object normal and unlit. Do not make the whole object glow.',
  right: ['Glowing parts have crisp borders', 'The rest stays dark and shaded'],
  wrong: [
    'The whole object glowing (that is plain emissive)',
    'A soft halo spilling past the edges (that is bloom)',
  ],
  searches:
    'glowing eyes robot lit windows screen lights glow map only parts light up tron lines runes neon keyboard armor',
  confusedWith: ['emissive', 'bloom', 'thermal-vision', 'decals'],
  order: 45,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float body(vec3 p) {
  float d = box(p - vec3(0., .62, 0.), vec3(.5, .36, .34), .1);
  d = min(d, box(p - vec3(0., 1.33, 0.), vec3(.42, .3, .32), .12));
  d = min(d, cylinder(p - vec3(0., 1.01, 0.), .13, .06));
  vec3 s = vec3(abs(p.x), p.yz);
  d = min(d, capsule(s, vec3(.6, .84, 0.), vec3(.68, .42, .1), .09));
  d = min(d, box(s - vec3(.24, .13, .04), vec3(.15, .13, .22), .05));
  d = min(d, capsule(p, vec3(0., 1.6, 0.), vec3(0., 1.8, 0.), .022));
  return min(d, length(p - vec3(0., 1.85, 0.)) - .07);
}
float map(vec3 p) { p.xz *= turn(-.35); return min(body(p), p.y); }
float mask(vec3 q) {
  float front = step(.2, q.z), d = 9.;
  d = min(d, length(vec2(abs(q.x) - .17, q.y - 1.36)) - .085);
  d = min(d, max(box(vec2(q.x, q.y - 1.16), vec2(.14, .018), .01), 0.) - .004);
  vec2 h = vec2(abs(q.x), q.y - .66) * 1.05;
  float heart = max(abs(length(h - vec2(.075, .05)) - 0.) - .085, -.01);
  heart = min(heart, max((h.x + abs(h.y + .02) * .9) - .15, h.y - .05));
  d = min(d, heart);
  float glow = smoothstep(.006, -.006, d) * front;
  glow = max(glow, step(1.78, q.y));
  return max(glow, smoothstep(.016, .01, abs(q.y - .36)) * step(q.y, .95) * step(abs(q.x), .51));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.7, 6.), way = ray(p, from, vec3(0., .93, 0.), 4.9), light = normalize(vec3(-.6, .7, .45));
  float t = march(from, way, 25.);
  vec3 wall = vec3(.018, .016, .05);
  if (t < 0.) return wall;
  vec3 at = from + way * t, n = normalAt(at), q = at;
  q.xz *= turn(-.35);
  vec3 cyan = vec3(.12, .95, .85);
  if (at.y < body(q)) {
    float near_ = 1. / (1. + 9. * dot(at.xz, at.xz));
    vec3 c = vec3(.035, .03, .085) * mix(.3, 1., shadow(at + n * .01, light, .2));
    return mix(c + cyan * near_ * mix(.35, .05, on), wall, smoothstep(2., 8., length(at.xz)));
  }
  vec3 metal = vec3(.2, .22, .3);
  vec3 c = metal * (.05 + .28 * max(dot(n, light), 0.) * shadow(at + n * .01, light, .1) + .1 * pow(1. - max(dot(n, -way), 0.), 3.)) * occlusion(at, n);
  float glow = mix(1., mask(q), on);
  return mix(c, cyan * mix(.9, 1.1, on), glow);
}
`,
  },
});
