import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lightning storm',
  summary: 'Bolts split dark, flashing clouds',
  meaning:
    'Heavy clouds light up from inside, and now and then a jagged bolt reaches the ground. For a moment it lights the whole scene, then it is dark again. Thunder follows later.',
  ask: 'Add a lightning storm: a branching bolt every 4 to 8 seconds at uneven times, lighting the clouds and ground for about 0.2 seconds, with a softer glow inside the clouds between strikes.',
  right: ['The whole scene brightens with the bolt', 'Long, uneven waits between bolts'],
  wrong: [
    'A bolt that lights nothing around it',
    'Constant flashing, which can trigger seizures',
    'A small spark between two objects (that is a lightning arc)',
  ],
  searches:
    'thunderstorm thunder bolt strike storm clouds flash dramatic weather electric sky dark ominous tornado rain horror night',
  confusedWith: ['lightning-arc', 'rain', 'screen-flash', 'tornado'],
  order: 64,
  picture: {
    kind: 'painted',
    still: 1.05,
    frames: [0.4, 1.05, 1.35, 2.4, 3.1],
    glsl: /* glsl */ `
// Sideways position of a bolt at a height, jagged at three sizes
float jag(float y, float seed) {
  float x = 0., size = .26, rate = 3.;
  for (int i = 0; i < 4; i++) {
    float at = y * rate, k = floor(at);
    x += (mix(hash(vec2(k, seed)), hash(vec2(k + 1., seed)), fract(at)) - .5) * size;
    size *= .5; rate *= 2.3;
  }
  return x;
}
vec3 picture(vec2 p) {
  float t = mod(time, 5.), strike = t > 1. ? exp(-(t - 1.) * 5.5) : 0.;
  float glow = .5 * exp(-(t - 2.4) * (t - 2.4) * 16.) + .4 * exp(-(t - 3.8) * (t - 3.8) * 9.);
  if (on < .5) strike = glow = 0.;
  float shore = -.52;
  float cloud = fbm(p * vec2(1.5, 2.6) + vec2(time * .04, 2.)), lumps = fbm(p * vec2(3.4, 5.) + 8.);
  vec3 c = mix(vec3(.035, .045, .075), vec3(.13, .15, .21), smoothstep(.3, .75, cloud * .7 + lumps * .35));
  c = mix(c, vec3(.17, .19, .23), smoothstep(.1, -.5, p.y) * .75);
  vec2 from = vec2(.28, .5);
  float lit = strike * exp(-length((p - from) * vec2(.9, 1.3)) * 1.1) + glow * exp(-length((p - vec2(-.6, .62)) * vec2(1., 1.6)) * 2.2);
  c += vec3(.75, .78, 1.15) * lit * smoothstep(.22, .75, lumps * .6 + cloud * .5) * 2.1 * smoothstep(-.6, .3, p.y);
  c += vec3(.12, .13, .2) * strike;
  if (strike > .02 && p.y < .56 && p.y > shore) {
    float x = from.x + jag(p.y, 3.) + (.5 - p.y) * -.12, d = abs(p.x - x);
    vec3 bolt = vec3(1.6, 1.6, 2.2) * (smoothstep(.016, .005, d) * 2. + .3 * exp(-d * 26.));
    for (int i = 0; i < 4; i++) {
      float f = float(i), start = .38 - f * .2, side = mod(f, 2.) < .5 ? -1. : 1., down = start - p.y;
      if (down < 0. || down > .3) continue;
      float bx = from.x + jag(start, 3.) + (.5 - start) * -.12 + side * down * (.7 + .3 * hash(vec2(f, 6.))) + jag(p.y, 9. + f) * .5 - jag(start, 9. + f) * .5;
      bolt += vec3(1.3, 1.3, 1.9) * smoothstep(.009 * (1. - down * 2.8), .001, abs(p.x - bx)) * 1.3;
    }
    c += bolt * min(strike * 1.6, 1.);
  }
  if (p.y < shore) {
    // The sea, with the flash on it
    float wave = noise(vec2(p.x * 7. / (.4 - p.y), p.y * 60. + time * .8));
    c = mix(vec3(.03, .045, .065), vec3(.09, .115, .15), wave);
    c += vec3(.8, .85, 1.2) * strike * exp(-abs(p.x - .25) * 2.6) * smoothstep(.45, .8, wave) * 1.6;
  }
  // A lighthouse on a rock
  vec2 q = p - vec2(-.78, shore);
  vec3 dark = vec3(.012, .016, .025) + vec3(.1, .11, .16) * strike * smoothstep(-.3, .9, q.x);
  if (q.y < .1 + .05 * noise(vec2(q.x * 9., 1.)) - abs(q.x) * .32 && q.y > -.3) c = dark;
  if (abs(q.x) < .055 - q.y * .05 && q.y > 0. && q.y < .5) c = dark * 1.6;
  if (abs(q.x) < .055 && abs(q.y - .5) < .012) c = dark;
  if (abs(q.x) < .026 && q.y > .5 && q.y < .565) c = vec3(1.2, .8, .3);
  if (q.y > .56 && q.y < .62 - abs(q.x) * 1.2) c = dark;
  return c;
}
`,
  },
});
