import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ambient occlusion',
  summary: 'Darker where things meet',
  meaning:
    'Corners, cracks and places where objects touch get less light from around them, so they are softly darker. Without it, things look like they float.',
  ask: 'Add ambient occlusion: softly darken creases, corners and places where objects meet, and leave open surfaces untouched.',
  right: ['Soft darkening in creases', 'Open, flat areas unchanged'],
  wrong: ['Dark halos around objects against the sky', 'Everything looking dirty (that is grime)'],
  searches:
    'ao ssao corners darker creases contact depth flat looking floating grounded cracks soft shadow clay render',
  confusedWith: ['contact-shadows', 'grime', 'global-illumination', 'hemisphere-lighting'],
  order: 240,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float map(vec3 p) {
  float d = min(p.y, p.z + 1.05);
  // Building blocks in a pile
  vec3 q = p - vec3(-.75, .4, -.35);
  q.xz *= turn(.2);
  d = min(d, box(q, vec3(.42, .4, .42), .03));
  q = p - vec3(.35, .4, -.45);
  q.xz *= turn(-.25);
  d = min(d, box(q, vec3(.42, .4, .42), .03));
  d = min(d, max(length((p - vec3(-.2, .8, -.4)).xy) - .42, max(abs(p.z + .4) - .4, .8 - p.y)) * .98);
  d = min(d, length(p - vec3(.05, .3, .42)) - .3);
  d = min(d, cylinder(p - vec3(1.12, .42, .1), .27, .39) - .03);
  d = min(d, cone(p - vec3(1.12, .84, .1), .32, .55));
  q = p - vec3(-1.05, .14, .55);
  q.xz *= turn(.5);
  return min(d, box(q, vec3(.38, .14, .19), .03));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.4, 5.4), way = ray(p, from, vec3(0., .62, 0.), 3.6);
  float t = march(from, way, 20.);
  vec3 at = from + way * t, n = normalAt(at);
  float open = 0.;
  for (int i = zero; i < 26; i++) {
    float f = float(i) + .35 * hash(p * 200.);
    float a = f * 2.4, z = (f + .5) / 27.;
    vec3 way2 = normalize(n * (z + .1) + vec3(cos(a) * sqrt(1. - z * z), sin(a) * sqrt(1. - z * z), sin(a * 1.7)) * .75);
    way2 = dot(way2, n) < 0. ? -way2 : way2;
    float h = 0.05 + .32 * fract(f * .618);
    open += clamp(map(at + way2 * h) / (h * .75), 0., 1.) / 26.;
  }
  vec3 c = vec3(.8, .78, .75) * (.72 + .16 * n.y + .1 * n.x);
  return c * mix(1., pow(open, 1.25) * 1.08, on);
}
`,
  },
});
