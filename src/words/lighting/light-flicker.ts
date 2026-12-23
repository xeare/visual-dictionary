import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light flicker',
  summary: 'Lamp stutters at uneven moments',
  meaning:
    'The lamp drops and recovers at irregular moments, and everything it lights changes with it. It says broken wiring, an old torch or danger nearby.',
  ask: 'Make the lamp flicker: sudden, uneven dips in brightness that also dim the wall and floor around it. Avoid a regular beat, and stay under three flashes per second.',
  right: ['Gaps between the dips are never equal', 'Walls and floor dim together with the lamp'],
  wrong: [
    'A smooth, regular rhythm (that is a light pulse)',
    'The flame moves but the light on the wall stays constant',
    'A fast strobe, which can trigger seizures',
  ],
  searches:
    'broken lamp buzzing fluorescent tube horror hallway torch candle fire wobble unstable stutter blinking faulty electricity power failing',
  confusedWith: ['light-pulse', 'emissive', 'practical-lights'],
  order: 192,
  picture: {
    kind: 'painted',
    still: 2.1,
    frames: [0.2, 0.5, 1.5, 2.1, 2.7],
    glsl: /* glsl */ `
#define LINE vec3(.65, 1., .45)
float dip(float t, float from, float to, float depth) { return 1. - depth * smoothstep(from - .03, from, t) * smoothstep(to + .04, to, t); }
// At most two dips in any second, at uneven times.
float level(float t) {
  t = mod(t, 4.);
  float dips = dip(t, .45, .56, .75) * dip(t, .95, 1.03, .45) * dip(t, 1.95, 2.4, .93) * dip(t, 2.95, 3.03, .6) * dip(t, 3.3, 3.52, .85);
  return mix(.85, dips, on);
}

// Brightness over time, drawn along the bottom, with a dot at this moment.
vec3 graph(vec3 c, vec2 p, float period) {
  float wide = min(aspect, 1.4) - .12, x = (p.x + wide) / (2. * wide), top = -.6;
  if (p.y > top) return c;
  c *= .22;
  if (abs(p.x) > wide) return c;
  float low = -.92, high = -.68, e = .004, now = mod(time, period) / period, d = 9.;
  for (int i = -8; i <= 8; i++) {
    float u = clamp(x + float(i) * e, 0., 1.);
    d = min(d, length(vec2((x - u) * 2. * wide, p.y - mix(low, high, level(u * period)))));
  }
  c = mix(c, LINE * (x < now ? 1. : .35), smoothstep(.022, .014, d));
  float dot_ = length(p - vec2(mix(-wide, wide, now), mix(low, high, level(now * period))));
  return mix(c, vec3(1.), smoothstep(.052, .042, dot_));
}

vec3 picture(vec2 p) {
  float lit = level(time);
  // A tube that hangs from one chain
  vec2 a = vec2(-.62, .52), b = vec2(.5, .22), ab = b - a, q = p;
  float along = clamp(dot(q - a, ab) / dot(ab, ab), 0., 1.), d = length(q - a - ab * along);
  // Bricks
  vec2 grid = p * vec2(3.4, 7.);
  grid.x += .5 * mod(floor(grid.y), 2.);
  vec2 f = abs(fract(grid) - .5);
  float mortar = max(smoothstep(.45, .49, f.x), smoothstep(.4, .47, f.y)), stone = hash(floor(grid) + 3.);
  vec3 wall = mix(vec3(.42, .2, .13) * (.6 + .6 * stone) * (.8 + .4 * noise(p * 30.)), vec3(.13, .11, .1), mortar);
  vec3 tint = vec3(.72, 1., .5);
  vec3 c = wall * (vec3(.03, .035, .05) + tint * lit * 1.5 / (.35 + 3.2 * d * d));
  c += tint * lit * .035 / (.03 + d * d) * .6;
  // Fitting, chain and loose wire
  vec2 way = normalize(ab), side = vec2(-way.y, way.x), m = q - (a + b) * .5 - side * .075;
  float fitting = box(vec2(dot(m, way), dot(m, side)), vec2(.7, .045), .02);
  float chain = max(abs(p.x - a.x - .06) - .012, .55 - p.y);
  float wire = length(vec2(p.x - .52 - .07 * sin((p.y - .3) * 9.), 0.)) - .01;
  wire = max(wire, .3 - p.y);
  c = mix(c, vec3(.05, .055, .05) * (1. + lit), smoothstep(.006, 0., min(min(fitting, chain), wire)));
  c = mix(c, mix(vec3(.11, .13, .1), vec3(1.6, 2., 1.3), lit), smoothstep(.045, .037, d));
  for (int i = 0; i < 2; i++) c = mix(c, vec3(.09), smoothstep(.006, 0., box(q - (i == 0 ? a : b), vec2(.05, .05), .02)));
  return graph(c, p, 4.);
}
`,
  },
});
