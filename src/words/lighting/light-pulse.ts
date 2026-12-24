import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light pulse',
  summary: 'Light slowly swells and fades',
  meaning:
    'The light grows and shrinks smoothly in an even rhythm, like breathing. It makes something feel alive, magical or important, or warns like an alarm.',
  ask: 'Make the light pulse: fade smoothly between dim and bright about every 2.5 seconds, lighting its surroundings in step. No sudden jumps, and never fully off.',
  right: ['An even rhythm you can predict', 'The surroundings brighten along with it'],
  wrong: [
    'Sudden, uneven jumps (that is light flicker)',
    'The object glows but the ground beside it does not change',
  ],
  searches:
    'breathing glow throbbing heartbeat magic crystal pickup collectible alarm warning light fade in and out pulsing blinking slowly save point',
  confusedWith: ['light-flicker', 'emissive', 'bloom', 'low-health-warning'],
  order: 194,
  picture: {
    kind: 'painted',
    still: 1.25,
    frames: [0, 0.6, 1.25, 1.9, 2.5],
    glsl: /* glsl */ `
#define LINE vec3(.3, .95, 1.)
float level(float t) { return mix(.3, .03 + 1.5 * pow(.5 - .5 * cos(t * 2. * PI / 2.5), 1.4), on); }

// Brightness over time, drawn along the bottom, with a dot at this moment.
vec3 graph(vec3 c, vec2 p, float period) {
  float wide = min(aspect, 1.4) - .12, x = (p.x + wide) / (2. * wide), top = -.5;
  if (p.y > top) return c;
  c *= .22;
  if (abs(p.x) > wide + .06) return c;
  float low = -.92, high = -.56, e = .004, now = mod(time, period) / period, d = 9.;
  for (int i = -8; i <= 8; i++) {
    float u = clamp(x + float(i) * e, 0., 1.);
    d = min(d, length(vec2((x - u) * 2. * wide, p.y - mix(low, high, level(u * period) / 1.6))));
  }
  c = mix(c, LINE * (x < now ? 1. : .35), smoothstep(.022, .014, d));
  float dot_ = length(p - vec2(mix(-wide, wide, now), mix(low, high, level(now * period) / 1.6)));
  return mix(c, vec3(1.), smoothstep(.052, .042, dot_));
}

float shard(vec3 p, vec3 foot, float lean, float around, float tall, float wide) {
  p -= foot;
  p.xz *= turn(around);
  p.xy *= turn(lean);
  p.y -= tall * .5;
  vec3 s = abs(p);
  float sides = max(s.x * .866 + s.z * .5, s.z);
  return max(sides - wide, (sides * 1.2 + s.y - tall * .5 - wide * .35) * .64);
}
float crystal(vec3 p) {
  float d = shard(p, vec3(0., -.1, 0.), 0., .3, 1.75, .27);
  d = min(d, shard(p, vec3(-.18, -.1, .05), -.5, 0., 1.2, .18));
  d = min(d, shard(p, vec3(.2, -.1, .05), .48, .2, 1.3, .19));
  d = min(d, shard(p, vec3(.1, -.1, .25), .3, -1.2, .8, .14));
  return min(d, shard(p, vec3(-.1, -.1, .25), -.35, 1.3, .7, .13));
}
float rocks(vec3 p) {
  float d = p.y + .07 * sin(p.x * 3.1 + 1.) * sin(p.z * 2.7);
  d = min(d, length((p - vec3(-1.35, .05, .1)) * vec3(1., 1.2, 1.)) - .42);
  d = min(d, length((p - vec3(1.42, .05, -.2)) * vec3(1., 1., 1.)) - .5);
  d = min(d, length((p - vec3(.95, 0., .85)) * vec3(1., 1.3, 1.)) - .24);
  return min(d, 2.2 + p.z + .35 * sin(p.x * 2.3) * sin(p.y * 2.9 + 1.)) * .8;
}
float map(vec3 p) { return min(crystal(p), rocks(p)); }
vec3 picture(vec2 p) {
  float lit = level(time);
  vec3 from = vec3(0., 1.7, 5.6), way = ray(p, from, vec3(0., .4, 0.), 3.9), glow = vec3(.08, .75, 1.);
  float t = march(from, way, 20.);
  vec3 at = from + way * t, n = normalAt(at), c;
  if (crystal(at) < rocks(at)) {
    float edge = pow(1. - max(dot(n, -way), 0.), 2.), face = .55 + .45 * dot(n, normalize(vec3(-.5, .7, .5)));
    c = vec3(.03, .12, .2) * face + glow * lit * (.35 + 1.1 * face) + vec3(.6, .9, 1.) * edge * lit * .8;
  } else {
    vec3 color = vec3(.42, .27, .5) * (.75 + .5 * noise(at * 6.)), to = vec3(0., .75, .15) - at;
    float far = length(to);
    c = color * vec3(.05, .04, .08) * occlusion(at, n) + color * glow * lit * 3.4 * (.2 + .8 * max(dot(n, to / far), 0.)) / (.35 + far * far);
  }
  float d = length((p - vec2(0., .22)) * vec2(1.1, .8));
  // The haze around the crystal grows as well as brightens
  float reach = .35 + .75 * lit;
  return graph(c + glow * lit * .34 * exp(-d * d / (reach * reach)), p, 5.);
}
`,
  },
});
