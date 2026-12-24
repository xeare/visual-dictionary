import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Foam',
  summary: 'White edges where water breaks',
  meaning:
    'Air mixed into water turns it white: on wave tops, along the shore, around rocks and behind boats. It shows where water is moving or hitting something.',
  ask: 'Add foam: broken white patches along the shoreline, around rocks and on wave crests, that move with the water and fade as they spread.',
  right: ['White only where water breaks or hits something', 'Lacy edges with holes in them'],
  wrong: ['A solid white outline around everything', 'White noise spread over all the water'],
  searches:
    'white water shoreline surf beach waves crash whitewater rapids splash wake sea foam spray coast rocks',
  confusedWith: [
    'ocean-waves',
    'water-depth-color',
    'flow-map',
    'waterfall',
    'splash',
    'bubble-wrap',
    'foam-rubber',
  ],
  order: 50,
  picture: {
    kind: 'painted',
    still: 1.5,
    glsl: /* glsl */ `
float lace(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  float a = 9., b = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j);
    float d = length(g + .5 + .4 * sin(time * .7 + 6.28 * vec2(hash(cell + g), hash(cell + g + 4.))) - f);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return 1. - smoothstep(.02, .24, b - a);
}
float rocks(vec2 p) {
  float d = length((p - vec2(.42, .3)) * vec2(1., 1.25)) - .2;
  d = min(d, length((p - vec2(.72, .08)) * vec2(1.1, 1.)) - .12);
  d = min(d, length(p - vec2(-.55, .55)) - .11);
  return d + .07 * (noise(p * 9.) - .5);
}
vec3 picture(vec2 p) {
  float wash = .05 * sin(time * .9 + p.x * 1.3), shore = p.y + .36 + .13 * sin(p.x * 1.9 + 1.) + .05 * noise(p * 4.) + wash;
  vec3 sand = vec3(.84, .67, .43) * (.9 + .16 * fbm(p * 26.));
  sand *= mix(.62, 1., smoothstep(-.02, -.16, shore));
  vec3 water = mix(vec3(.12, .62, .6), vec3(.01, .16, .3), smoothstep(0., 1.1, shore)) * (.92 + .16 * noise(p * vec2(4., 11.) + time * .3));
  vec3 c = mix(sand, mix(sand * vec3(.6, .85, .85), water, smoothstep(0., .22, shore)), smoothstep(-.004, .004, shore));
  float d = rocks(p);
  if (on > .5 && shore > -.01) {
    float net = lace(p * 9. + .5 * vec2(noise(p * 4.), noise(p * 4. + 9.))), fine = lace(p * 21.);
    float edge = smoothstep(.075, .0, shore);
    float behind = smoothstep(.36, .03, shore) * smoothstep(.0, .05, shore);
    float around = smoothstep(.13, .0, d) , trail = smoothstep(.2, 0., abs(p.x - .5 + .1 * sin(p.y * 9.))) * smoothstep(.2, .0, p.y) * smoothstep(-.32, -.05, p.y) * .8;
    float breaker = abs(shore - .62 - .06 * sin(p.x * 3.4 + time * .4)) , roll = smoothstep(.12, .0, breaker) * smoothstep(.25, .6, noise(vec2(p.x * 2.2 + time * .15, 3.)));
    float amount = max(max(edge * 1.4, behind * .85), max(around * 1.35, max(trail, roll * 1.1)));
    c = mix(c, vec3(.97, 1., 1.), smoothstep(.3, .75, amount * (.35 + .65 * max(net, fine * .9)) + smoothstep(.75, 1.3, amount) * .5));
  }
  if (d < 0.) {
    float lit = clamp(.55 + 2.2 * (rocks(p + vec2(-.02, .025)) - d) / .03 * .35, .25, 1.3);
    c = vec3(.24, .21, .2) * lit * (.85 + .3 * fbm(p * 18.));
  }
  return c;
}
`,
  },
});
