import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Asymmetrical balance',
  summary: 'Small thing balances a big one',
  meaning:
    'The two sides differ but feel equally heavy, like a seesaw: something big near the middle is balanced by something small, bright or detailed further out on the other side. It feels calm but more alive than symmetry.',
  ask: 'Balance the picture asymmetrically: place a large, quiet shape on one side and a small, bright or detailed one far out on the other, so neither side feels empty or too heavy.',
  right: ['Both sides hold your attention', 'The small thing is brighter or further out'],
  wrong: [
    'Everything crammed on one side, so the picture tips over',
    'Two matching halves (that is symmetry)',
  ],
  searches:
    'visual weight unbalanced lopsided one side heavy empty side counterweight seesaw scale layout uneven tipping balance',
  confusedWith: ['symmetry', 'rule-of-thirds', 'negative-space'],
  order: 18.5,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 picture(vec2 p) {
  float water = p.y + .22;
  vec3 c = mix(vec3(.98, .8, .72), vec3(.6, .72, .84), smoothstep(-.2, 1., p.y));
  if (water < 0.) c = mix(vec3(.62, .76, .82), vec3(.16, .36, .48), smoothstep(0., -.8, water)) * (1. - .08 * step(.72, noise(vec2(p.x * 5., p.y * 40.))));
  // A great dark rock with a bent pine, and its reflection
  for (int i = 0; i < 2; i++) {
    vec2 q = i == 0 ? vec2(p.x, -.44 - p.y) : p;
    float show = i == 0 ? step(water, 0.) * .45 : step(0., water);
    float rock = q.y - .5 + 1.25 * pow(abs(q.x + .52) * 1.45, 1.7) - .1 * noise(q * 7.);
    float side = smoothstep(-.1, .25, q.x + .5 + .2 * noise(q * 5.));
    c = mix(c, mix(vec3(.2, .22, .25), vec3(.08, .1, .15), side), fill(rock * .5) * show);
    float tree = box((q - vec2(-.45, .58)) * turn(-.3), vec2(.02, .17), .01);
    float leaves = min(length((q - vec2(-.36, .76)) * vec2(1., 2.3)) - .22, length((q - vec2(-.56, .66)) * vec2(1., 2.6)) - .16);
    c = mix(c, vec3(.05, .2, .13), fill(min(tree, leaves)) * show);
    // One small red sail
    vec2 b = q - mix(vec2(-.2, -.22), vec2(.88, -.22), on);
    float sail = max(max(b.x * 1.6 + b.y - .35, -b.x - .02), .05 - b.y);
    float back = max(max(-b.x * 2.4 + b.y - .3, b.x + .035), .05 - b.y);
    float hull = max(box(b - vec2(0., .01), vec2(.17, .035), .01), abs(b.x) - .12 - b.y);
    c = mix(c, vec3(.95, .08, .05), fill(min(sail, back)) * show);
    c = mix(c, vec3(.98, .95, .9), fill(hull) * show);
  }
  return c;
}
`,
  },
});
