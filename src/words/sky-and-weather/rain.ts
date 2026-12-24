import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rain',
  summary: 'Slanted streaks and splashes',
  meaning:
    'Convincing rain is thin, see-through streaks that all lean with the wind, near ones larger and faster, plus splashes where drops hit the ground.',
  ask: 'Add rain: thin, semi-transparent streaks slanted with the wind in several depth layers, with small splashes and ripples where drops land.',
  right: ['All streaks lean the same way', 'Splashes on the ground'],
  wrong: ['Thick white lines falling straight down', 'Rain falling indoors or passing through roofs'],
  searches:
    'raining storm drops downpour wet weather splash drizzle thunderstorm monsoon falling water umbrella',
  confusedWith: ['snowfall', 'wetness', 'particles', 'water-droplets', 'lightning-storm', 'rainbow'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.17, .21, .25), vec3(.075, .1, .13), smoothstep(-.3, .9, p.y));
  for (int i = 0; i < 3; i++) {
    float f = float(i), x = p.x * (1.7 - f * .4) + f * 7.;
    float roof = .1 - .16 * f + .3 * hash(vec2(floor(x), f)) + .12 * (.5 - abs(fract(x) - .5)) * step(.4, hash(vec2(floor(x), f + 2.)));
    vec3 house = mix(vec3(.115, .145, .175), vec3(.035, .045, .06), f / 2.);
    if (p.y < roof) {
      c = house;
      vec2 w = vec2(fract(x) * 4., p.y * 6. + 9.);
      if (i > 0 && hash(floor(w) + floor(x) * 3. + f) > .72 && abs(fract(w.x) - .5) < .26 && abs(fract(w.y) - .5) < .3 && p.y < roof - .13) c = vec3(.75, .48, .17);
    }
  }
  float road = -.5;
  if (p.y < road) c = mix(vec3(.05, .065, .08), vec3(.1, .13, .15), smoothstep(-1., road, p.y)) * (.85 + .3 * noise(vec2(p.x * 7., p.y * 30.)));
  // Someone under an umbrella
  vec2 q = p - vec2(-.25, -.72);
  float body = min(box(q - vec2(0., .3), vec2(.085 + .05 * (.4 - q.y), .2), .05), length(q - vec2(.0, .55)) - .062);
  body = min(body, box(vec2(abs(q.x) - .045, q.y - .07), vec2(.025, .09), .01));
  c = mix(c, vec3(.02, .025, .04), step(body, 0.));
  c = mix(c, vec3(.02), step(box(q - vec2(.09, .55), vec2(.008, .25), 0.), 0.));
  vec2 u = q - vec2(.09, .62);
  float dome = max(length(u * vec2(1., 1.25)) - .36, -.0 - u.y + .03 * abs(sin(u.x * 26.)));
  c = mix(c, vec3(.62, .05, .035) * (.7 + .8 * smoothstep(-.3, .35, u.y - u.x * .5)), step(dome, 0.));
  if (on < .5) return c;
  bool dry = abs(u.x + .06) < .3 && u.y < .1 && u.y > -.75;
  for (int i = 0; i < 4; i++) {
    float f = float(i), size = 24. - f * 5.2;
    vec2 r = p;
    r.x += r.y * .2;
    r = r * vec2(size, size * .15) + vec2(f * 3.7, 0.);
    float column = floor(r.x);
    r.y += time * (1.9 + f * .25) + hash(vec2(column, f)) * 9.;
    float k = hash(vec2(column, floor(r.y) + f * 13.)), along = fract(r.y);
    float streak = smoothstep(.09, .0, abs(fract(r.x) - .5)) * smoothstep(.0, .12, along) * smoothstep(.55, .3, along) * step(.42, k);
    c += vec3(.55, .66, .76) * streak * (.2 + .13 * f) * (dry && i < 3 ? 0. : 1.);
  }
  // Splashes
  if (p.y < road + .02) for (int i = 0; i < 26; i++) {
    float f = float(i), beat = time * 1.6 + hash(vec2(f, 1.)), age = fract(beat), n = floor(beat);
    vec2 at = vec2(-1.45 + 2.9 * hash(vec2(f, n)), -.52 - .46 * hash(vec2(f, n + 9.))), s = p - at;
    if (abs(at.x + .25) < .28) continue;
    float near = .5 - at.y * .7, ringing = abs(length(s * vec2(1., 3.2)) - age * .1 * near);
    c += vec3(.5, .6, .68) * smoothstep(.009, 0., ringing) * (1. - age) * .8;
    float hop = age * (1. - age) * .2 * near;
    c += vec3(.7, .8, .88) * (1. - age) * (smoothstep(.01, .003, length(s - vec2(.03 * age, hop))) + smoothstep(.009, .003, length(s - vec2(-.04 * age, hop * .7))));
  }
  return c + vec3(.05, .06, .07) * smoothstep(.1, -.5, abs(p.y + .4));
}
`,
  },
});
