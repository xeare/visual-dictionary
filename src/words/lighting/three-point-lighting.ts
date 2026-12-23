import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Three-point lighting',
  summary: 'Main, soft and back light together',
  meaning:
    'The classic portrait setup: a strong main light from one side, a weaker one to soften the shadows, and one from behind to separate the subject from the background.',
  ask: 'Use three-point lighting: a strong key light from one side, a weak fill from the other, and a back light that outlines the subject.',
  right: ['One side brighter, but no black shadows', 'A bright edge against the background'],
  wrong: ['Even light from the front, like a passport photo', 'All three lights equally strong'],
  searches:
    'portrait lighting character render key light fill light back light studio setup showcase flat lighting classic',
  confusedWith: ['fill-light', 'rim-light'],
  order: 200,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${bust}
float map(vec3 p) { p.xz *= turn(-.3); return bust(p); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.25, 5.4), way = ray(p, from, vec3(0., 1.02, 0.), 4.6);
  float t = march(from, way, 12.);
  vec3 back = mix(vec3(.1, .11, .14), vec3(.03, .034, .045), smoothstep(.1, 1.3, length(p - vec2(0., .1))));
  if (t < 0.) return back;
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.68, .62, .56);
  float open = occlusion(at, n);
  if (on < .5) return color * (.62 * max(dot(n, vec3(0., 0., 1.)), 0.) + .06) * mix(.75, 1., open);
  vec3 key = normalize(vec3(-.8, .6, .75)), fill = normalize(vec3(.95, .1, .7)), rear = normalize(vec3(.75, .5, -.8));
  vec3 c = shine(n, way, key, color, 0., .5) * vec3(.72, .6, .46) * shadow(at + n * .01, key, .12);
  c += color * vec3(.12, .17, .28) * (max(dot(n, fill), 0.) + .15) * open;
  c += shine(n, way, rear, color, 0., .4) * vec3(1.7, 2., 2.5) * shadow(at + n * .01, rear, .1);
  vec3 other = normalize(vec3(-.8, .7, -.8));
  return c + shine(n, way, other, color, 0., .4) * vec3(.5, .55, .7) * shadow(at + n * .01, other, .1);
}
`,
  },
});
