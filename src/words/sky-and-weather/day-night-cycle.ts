import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Day-night cycle',
  summary: 'Sun, sky and shadows change hourly',
  meaning:
    'Time passes in the world: the sun crosses the sky, colors go from cool morning to orange evening, night falls and windows light up. The same place feels new at every hour.',
  ask: 'Add a day-night cycle: move the sun across the sky, blend sky, light and shadow colors through dawn, noon, dusk and night, and turn on windows and lamps after sunset.',
  right: ['Shadows turn and stretch with the sun', 'Lights come on as it gets dark'],
  wrong: [
    'The picture only gets darker and lighter',
    'Sudden jumps between day and night',
    'Night so dark that you cannot play',
  ],
  searches:
    'time of day passing sunrise sunset night falls clock hours minecraft stardew dynamic sky lights turn on at night always noon static',
  confusedWith: ['golden-hour', 'blue-hour', 'moonlight', 'day-for-night'],
  order: 92,
  picture: {
    kind: 'painted',
    still: 5.9,
    frames: [0.6, 2, 3.9, 5.2, 7],
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  // One day lasts 8 seconds: sunrise at 0, noon at 2.5, sunset at 5, then night
  float t = on > .5 ? mod(time, 8.) : 2.5, day_ = t / 5.;
  float way = PI * (1. - day_), high = t < 5. ? sin(way) : -sin((t - 5.) / 3. * PI);
  vec2 sun = vec2(cos(way) * 1.15, -.38 + high * 1.1);
  if (t > 5.) sun = vec2(1.15, -.38 + high * .8);
  float light = smoothstep(-.12, .35, high), low = exp(-high * high * 10.), night = 1. - smoothstep(-.35, .12, high);
  vec3 top = mix(vec3(.012, .02, .07), vec3(.1, .34, .8), light), rim = mix(vec3(.04, .07, .17), vec3(.55, .78, .95), light);
  rim = mix(rim, vec3(1.15, .42, .12), low);
  top = mix(top, vec3(.24, .16, .42), low * .75);
  vec3 c = mix(rim, top, smoothstep(-.35, .8, p.y));
  vec2 g = p * 15., cell = floor(g);
  c += vec3(.9) * night * step(.8, hash(cell)) * smoothstep(.09, .02, length(fract(g) - .3 - .4 * hash(cell + 2.)));
  c += vec3(1., .5, .18) * exp(-length(p - sun) * 3.) * (.25 + .7 * low) * (1. - night);
  c = mix(c, vec3(1.7, 1.45, 1.) * mix(vec3(1.), vec3(1., .55, .25), low), smoothstep(.115, .1, length(p - sun)));
  vec2 m = p - vec2(-.6, mix(-.5, .6, night));
  if (night > .05 && length(m) < .1 && length(m - vec2(.05, .03)) > .085) c = vec3(.95, .95, .8);
  // What the sun does to everything below
  vec3 tint = mix(vec3(.07, .1, .22), vec3(1.05, 1., .92), light);
  tint = mix(tint, vec3(1., .5, .26), low * .7);
  for (int i = 0; i < 2; i++) {
    float f = float(i), hill = -.24 - f * .14 + .09 * sin(p.x * (1.9 - f * .6) + f * 2. + 1.);
    if (p.y < hill) c = mix(vec3(.2, .42, .24), vec3(.3, .52, .14), f) * tint * (.85 + .2 * noise(p * vec2(12., 30.)));
  }
  float ground = -.44, slant = clamp(-sun.x / max(high + .15, .2), -2.6, 2.6);
  // Long shadows on the grass, away from the sun
  if (p.y < ground && light > .1) {
    float down = (ground - p.y) / .4;
    for (int i = 0; i < 3; i++) {
      float f = float(i), x = -.72 + f * .62, reach = mix(.95, .3, clamp(high, 0., 1.));
      if (abs(p.x - x - slant * down * .55) < .19 && down < reach) c *= mix(1., .5, light);
    }
  }
  for (int i = 0; i < 3; i++) {
    float f = float(i), x = -.72 + f * .62, tall = .24 + .1 * mod(f, 2.);
    vec2 q = p - vec2(x, ground);
    float facing = clamp(.75 + sign(sun.x) * q.x * 1.5, .5, 1.1);
    if (abs(q.x) < .19 && q.y > -.02 && q.y < tall) {
      c = (i == 1 ? vec3(.85, .55, .3) : vec3(.82, .76, .62)) * tint * facing;
      vec2 w = vec2(abs(q.x) - .09, q.y - tall * .62);
      if (abs(w.x) < .042 && abs(w.y) < .05) c = mix(vec3(.16, .25, .33) * tint, vec3(1.5, .95, .3), smoothstep(.25, .75, night + low * .35));
      if (abs(q.x) < .032 && q.y < .1) c = vec3(.25, .12, .07) * tint;
    }
    if (q.y >= tall && q.y < tall + .17 - abs(q.x) * .72) c = (i == 1 ? vec3(.2, .3, .5) : vec3(.62, .17, .1)) * tint * facing;
  }
  // Warm light from the windows on the grass
  if (p.y < ground) for (int i = 0; i < 3; i++) c += vec3(.35, .2, .06) * night * exp(-length((p - vec2(-.72 + float(i) * .62, ground - .07)) * vec2(3.4, 9.)) * 1.4);
  vec2 tree = p - vec2(1.12, -.1);
  if (abs(tree.x) < .022 && tree.y < 0. && tree.y > -.4) c = vec3(.25, .15, .09) * tint;
  if (length(tree * vec2(1., .82)) < .2 + .02 * noise(tree * 24.)) c = vec3(.13, .38, .12) * tint * clamp(.8 + sign(sun.x) * tree.x * 2. + tree.y, .5, 1.3);
  return c;
}
`,
  },
});
