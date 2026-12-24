import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Eye adaptation',
  summary: 'Blinded, then your eyes adjust',
  meaning:
    "Walking out of a dark tunnel, everything is painfully bright for a moment and then settles. The picture's exposure follows how bright the view is, with a short delay.",
  ask: 'Add automatic exposure: slowly adjust brightness toward what the view needs, taking about a second, faster when it gets brighter than when it gets darker.',
  right: [
    'A bright flash when leaving a dark place, then it settles',
    'Both indoors and outdoors end up readable',
  ],
  wrong: ['Brightness pumping with every small turn', 'The outdoors staying pure white'],
  searches:
    'auto exposure hdr tunnel cave exit bright blinding adjust dark room brightness eyes iris going outside',
  confusedWith: ['tone-mapping', 'bloom', 'screen-flash', 'overexposure', 'fade-to-black'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 2.7,
    frames: [0.2, 1.1, 1.8, 2.5, 3.6],
    glsl: /* glsl */ `
vec3 outdoors(vec3 from, vec3 way) {
  vec3 sky = mix(vec3(4.6, 6.4, 7.4), vec3(1.3, 3.2, 6.6), smoothstep(0., .5, way.y));
  float cloud = smoothstep(.5, .68, fbm(way.xy / max(way.y + .25, .05) * 1.4));
  sky = mix(sky, vec3(8.2), cloud * smoothstep(.02, .2, way.y));
  for (int i = 2; i >= 0; i--) {
    float f = float(i), h = .03 + .05 * f + .05 * noise(vec2(way.x * (5. - f) + f * 9., f));
    sky = mix(sky, mix(vec3(1., 2.3, .7), vec3(2.2, 3.6, 4.2), f / 2.4), smoothstep(.004, -.004, way.y - h));
  }
  if (way.y < 0.) {
    vec3 at = from + way * (-from.y / way.y);
    sky = mix(vec3(1.7, 3.1, .6), vec3(3.8, 2.9, 1.7), smoothstep(.62, .5, abs(at.x + .3 * sin(at.z * .5)))) * (.8 + .4 * noise(at.xz * 3.));
  }
  return sky;
}
vec3 picture(vec2 p) {
  float t = mod(time, 5.), out_ = smoothstep(.3, 2., t);
  vec3 from = vec3(0., 1.2, 5.6 - 4.7 * out_), way = ray(p, from, vec3(0., 1.32, from.z - 5.), 1.5);
  vec3 c = outdoors(from, way);
  // The tunnel ends at z 0
  if (from.z > 0.) {
    float mouth = from.z / -way.z;
    vec3 at = from + way * mouth;
    float arch = max(abs(at.x) - 1.25, at.y < 1.4 ? -1. : length(vec2(at.x, at.y - 1.4)) - 1.25);
    if (arch > 0. || at.y < 0.) {
      float r = 1e3;
      vec2 o = vec2(from.x, from.y - 1.4), d = way.xy;
      float b = dot(o, d), a = dot(d, d);
      float round_ = (-b + sqrt(max(b * b - a * (dot(o, o) - 1.5625), 0.))) / a, side = 1.25 / max(abs(way.x), .001), floor_ = -from.y / min(way.y, -.001);
      r = min(way.y < 0. ? floor_ : 1e3, from.y + way.y * side < 1.4 ? side : round_);
      vec3 q = from + way * r;
      vec2 brick = q.y < .01 ? q.xz * vec2(2., 1.4) : vec2(q.z * 1.6, atan(q.x, q.y - 1.) * 4.5);
      brick.x += .5 * mod(floor(brick.y), 2.);
      vec2 f = abs(fract(brick) - .5);
      vec3 stone = vec3(.36, .3, .27) * (.75 + .5 * hash(floor(brick))) * mix(1., .45, smoothstep(.42, .47, max(f.x, f.y)));
      c = stone * (.32 + 1.6 * exp(-max(q.z, 0.) * .8));
    }
  }
  // Set for the tunnel at first; follows the light a moment later
  float inside = 1.5, outside = .17;
  return c * mix(inside, mix(inside, outside, smoothstep(1.7, 3.1, t)), on) * mix(1., .9, on);
}
`,
  },
});
