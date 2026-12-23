import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Ocean waves',
  summary: 'Rolling, pointed swells at sea',
  meaning:
    'Real sea waves have sharp crests and wide, flat dips, come in many sizes at once and travel roughly with the wind.',
  ask: "Make ocean waves: sum many moving waves of different sizes with sharp crests and wide troughs, mostly in the wind's direction, so no pattern repeats.",
  right: ['Sharp tops, wide dips', 'Big swells with small ripples on them'],
  wrong: ['Smooth, even bumps like a bedsheet', 'A pattern that clearly repeats'],
  searches:
    'sea water surface swell gerstner fft storm boat waves rolling choppy rough sea flat water pirate ship',
  confusedWith: ['ripples', 'foam', 'shoreline-waves'],
  order: 10,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
float sea(vec2 p, int layers) {
  float h = 0., size = 1., pitch = .34, angle = .3;
  vec2 q = p;
  for (int i = 0; i < layers; i++) {
    vec2 d = vec2(sin(angle), cos(angle));
    float x = dot(q, d) * pitch + time * sqrt(pitch) * 1.5 + float(i) * 1.7;
    float wave = 1. - abs(sin(x));
    h += size * (wave * wave - .3);
    q += d * cos(x) * size * .35;
    size *= .56;
    pitch *= 1.72;
    angle += 1.9;
  }
  return h * mix(.012, .62, on);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.5, 8.), way = ray(p, from, vec3(0., .75, 0.), 1.75), sun = normalize(vec3(-.45, .28, -.8));
  vec3 sky = mix(vec3(.75, .8, .82), vec3(.24, .4, .58), smoothstep(0., .5, way.y)) + vec3(.8, .6, .35) * pow(max(dot(way, sun), 0.), 12.);
  float t = max((1.4 - from.y) / min(way.y, -.001), 0.);
  if (way.y > .03) return sky;
  bool found = false;
  for (int i = zero; i < 100; i++) {
    vec3 q = from + way * t;
    float d = q.y - sea(q.xz, 6);
    if (d < .006 * t) { found = true; break; }
    t += max(d * .5, .01 * t);
    if (t > 90.) break;
  }
  if (!found) return sky;
  vec3 at = from + way * t;
  vec2 e = vec2(.012 + .004 * t, 0.);
  float h = sea(at.xz, 9);
  vec3 n = normalize(vec3(h - sea(at.xz + e, 9), e.x, h - sea(at.xz + e.yx, 9)));
  vec3 back = reflect(way, n);
  back.y = abs(back.y);
  float edge = .03 + .97 * pow(1. - max(dot(n, -way), 0.), 5.);
  vec3 mirror = mix(vec3(.75, .8, .82), vec3(.24, .4, .58), smoothstep(0., .5, back.y));
  vec3 deep = vec3(.008, .07, .1) + on * vec3(.03, .26, .24) * smoothstep(-.1, 1.1, h);
  vec3 c = mix(deep, mirror, edge * .9) + vec3(1.6, 1.3, .9) * pow(max(dot(back, sun), 0.), 90.);
  c = mix(c, vec3(.9), on * smoothstep(.72, 1.1, h + .35 * (noise(at.xz * 6.) - .5)) * .7);
  return mix(c, vec3(.72, .77, .8), smoothstep(16., 90., t));
}
`,
  },
});
