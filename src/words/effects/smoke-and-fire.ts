import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Smoke and fire',
  summary: 'Flames lick up, smoke curls away',
  meaning:
    'Fire is brightest and widest at the bottom, breaks into tongues as it rises, and turns into smoke that spreads and thins. It never repeats the same shape.',
  ask: 'Add fire and smoke: flames that rise, narrow and break into tongues, yellow-white at the base to red at the tips, then smoke that curls, widens and fades.',
  right: ['Hottest and brightest near the base', 'Smoke spreads and slows as it rises'],
  wrong: ['Orange blobs floating straight up', 'Flames looping in a visible pattern'],
  searches:
    'campfire flame burning fire torch explosion smoke simulation candle bonfire volumetric embers blaze burn',
  confusedWith: ['flipbook', 'dissolve', 'particles', 'lava-flow', 'embers', 'tornado'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 2.3,
    glsl: /* glsl */ `
float limb(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
vec3 picture(vec2 p) {
  float light = on * (1. + .1 * sin(time * 11.) + .07 * sin(time * 27.));
  vec3 c = mix(vec3(.03, .035, .07), vec3(.008, .01, .03), p.y * .5 + .5);
  float ground = p.y + .56;
  if (ground < 0.) c = vec3(.08, .062, .05) * (.8 + .4 * noise(vec2(p.x * 9., p.y * 34.)));
  c += c * vec3(9., 3.6, 1.) * light * exp(-length((p - vec2(0., -.5)) * vec2(1., 1.7)) * 1.9);
  if (on > .5) {
    // Smoke: a column that bends, widens and thins
    float up = p.y + .1, lean = .16 * sin(up * 1.8 - time * .5) * up;
    vec2 s = vec2(p.x - lean, p.y);
    vec2 roll = vec2(fbm(s * 2.6 + vec2(0., -time * .55)), fbm(s * 2.6 + vec2(7., -time * .5))) - .5;
    float wide = .13 + .3 * max(up, 0.), thick = fbm(s * 3. + roll * 2.4 + vec2(0., -time * .8));
    float column = smoothstep(1.25, .1, abs(s.x + roll.x * .45) / wide) * smoothstep(-.15, .35, up) * smoothstep(1.35, .4, up);
    float dense = column * smoothstep(.28, .62, thick);
    vec3 gray = mix(vec3(.09, .085, .095), vec3(.32, .3, .31), thick) + vec3(.7, .22, .05) * smoothstep(.55, -.1, up) * .7;
    c = mix(c, gray, dense * .85);
  }
  // Logs and stones
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    vec2 a = i < 2 ? vec2(-.36 + .72 * f, -.62) : vec2(-.25 + .5 * (f - 2.), -.66), b = i < 2 ? vec2(.16 - .32 * f, -.42) : vec2(.3 - .6 * (f - 2.), -.6);
    float d = limb(p, a, b) - .052;
    if (d < 0.) { c = vec3(.13, .065, .035) * (.7 + .8 * noise(p * vec2(16., 50.))); c += vec3(1.3, .28, .03) * light * smoothstep(-.005, -.05, d) * smoothstep(.45, .75, noise(p * 26. + time * .3)) * smoothstep(.35, 0., abs(p.x)); c += vec3(.5, .2, .06) * light * smoothstep(-.05, 0., d) * .35; }
  }
  for (int i = 0; i < 7; i++) {
    float f = float(i);
    vec2 q = p - vec2(-.57 + f * .19, -.72 - .035 * sin(f * 2.6));
    float d = length(q * vec2(1., 1.35)) - .095 - .012 * sin(f * 5.);
    if (d < 0.) c = vec3(.17, .165, .17) * (.55 + 2.4 * max(q.y, 0.) + .3 * noise(p * 20.)) * mix(vec3(1.), vec3(3.4, 1.8, .9), light * smoothstep(-.02, .09, q.y));
  }
  if (on < .5) return c;
  for (int i = 0; i < 2; i++) {
    float f = float(i);
    vec2 q = (p - vec2(.02 - .04 * f, -.55)) * (1. + .5 * f);
    float up = q.y / .92;
    q.x += (noise(vec2(q.y * 3.2 - time * 2.6, f * 9.)) - .5) * .42 * max(up, 0.);
    float tongue = noise(vec2(q.x * 6. + f * 5., q.y * 3.1 - time * 3.2)) * .62 + noise(vec2(q.x * 13., q.y * 6. - time * 5.)) * .38;
    float shape_ = 1. - abs(q.x) / (.36 * pow(max(1. - up, .001), .72) + .012) ;
    float hot = shape_ * .95 + (tongue - .52) * (1.1 + 1.4 * up) - up * .22;
    float body = smoothstep(.02, .3, hot) * smoothstep(-.08, .03, q.y) * step(up, 1.);
    vec3 flame = mix(vec3(1., .1, .01), vec3(1.9, .72, .08), smoothstep(.05, .5, hot));
    flame = mix(flame, vec3(3., 2.3, 1.1), smoothstep(.5, 1.05, hot - up * .5));
    c = mix(c, flame, body * .95);
  }
  for (int i = 0; i < 16; i++) {
    float f = float(i), age = fract(time * (.28 + .2 * hash(vec2(f, 1.))) + hash(vec2(f, 2.)));
    vec2 at = vec2((hash(vec2(f, 3.)) - .5) * .3 + .22 * sin(age * 5. + f) * age, -.45 + age * 1.35);
    c += vec3(2.4, .9, .15) * smoothstep(.0085, .002, length(p - at)) * (1. - age);
  }
  return c + vec3(.55, .2, .04) * exp(-length(p - vec2(0., -.25)) * 2.6) * light * .5;
}
`,
  },
});
