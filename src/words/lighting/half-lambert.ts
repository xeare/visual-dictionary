import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Half-Lambert',
  summary: 'Light wraps onto the dark side',
  meaning:
    'A shading trick: light fades slowly all the way around an object instead of stopping halfway. The side facing away gets darker but keeps its shape instead of going flat.',
  ask: 'Use Half-Lambert (wrap lighting) shading: brightness is (0.5 x N dot L + 0.5) squared, so one light fades around the form. Do not add a second lamp for this.',
  right: ['The dark side still shows bumps and curves', 'One long, smooth fade'],
  wrong: ['A flat, dead dark half', 'A visible second light direction (that is fill light)'],
  searches:
    'wrap lighting wrapped diffuse dark side too black flat shadow side soft shading team fortress half life cartoon shading terminator lambert',
  confusedWith: ['fill-light', 'subsurface-scattering', 'cel-shading'],
  order: 216,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float skin(vec3 p) {
  vec3 q = p - vec3(0., .78, 0.);
  float a = atan(q.z, q.x), groove = pow(abs(sin(a * 5. + .3)), .55);
  return (length(vec2(length(q.xz) - .46, q.y * 1.02)) - (.6 + .13 * groove)) * .55;
}
float stalk(vec3 p) { return min(capsule(p, vec3(0., 1.1, 0.), vec3(.04, 1.58, 0.), .1), capsule(p, vec3(.04, 1.58, 0.), vec3(.26, 1.8, .05), .085)); }
float map(vec3 p) { return min(min(skin(p), stalk(p)), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.9, 6.4), way = ray(p, from, vec3(0., .84, 0.), 4.9), light = normalize(vec3(-1., .42, -.12));
  float t = march(from, way, 40.);
  vec3 floor_ = vec3(.05, .3, .32);
  if (t < 0.) return floor_;
  vec3 at = from + way * t, n = normalAt(at);
  if (at.y < min(skin(at), stalk(at))) return mix(floor_ * (.3 + .7 * shadow(at, light, .1)) * mix(.4, 1., occlusion(at, n)), floor_, smoothstep(1.8, 6., length(at.xz)));
  vec3 color = skin(at) < stalk(at) ? vec3(1., .33, .03) : vec3(.3, .42, .1);
  float nl = dot(n, light), plain = max(nl, 0.), wrapped = pow(nl * .5 + .5, 2.);
  return color * (.03 + 1.3 * mix(plain, wrapped, on));
}
`,
  },
});
