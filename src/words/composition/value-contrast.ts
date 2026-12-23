import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Value contrast',
  summary: 'Light against dark guides the eye',
  meaning:
    'Value means how light or dark something is. When the important thing is light on dark, or dark on light, it reads instantly, even in black and white.',
  ask: 'Group the scene into three clear values: light background, middle ground, dark foreground, and give the subject the strongest light-dark contrast.',
  right: ['Still readable in black and white', 'The subject stands out when you squint'],
  wrong: ['Everything the same middle gray', 'Relying on color alone to stand out'],
  searches:
    'muddy hard to see blends in background stand out squint black and white grayscale brightness focus hierarchy busy',
  confusedWith: [
    'rule-of-thirds',
    'readable-silhouette',
    'leading-lines',
    'rim-light',
    'figure-ground',
    'accent-color',
    'complementary-colors',
  ],
  order: 20,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float person(vec2 p) {
  float d = length(p - vec2(0., .44)) - .062;
  d = min(d, max(abs(p.x) - .06 - (.38 - p.y) * .2, max(p.y - .38, .05 - p.y)));
  d = min(d, box(p - vec2(-.045, .03), vec2(.025, .05), .01));
  d = min(d, box(p - vec2(.045, .03), vec2(.025, .05), .01));
  return min(d, box((p - vec2(.17, .27)) * turn(.0), vec2(.009, .3), .0));
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.4, .3, .32), mix(vec3(1., .8, .55), vec3(.75, .72, .7), smoothstep(-.2, 1., p.y)), on);
  float sun = length(p - vec2(.28, .2));
  c = mix(c, mix(vec3(.45, .33, .3), vec3(1.3, 1.1, .8), on), smoothstep(.41, .4, sun));
  for (int i = 0; i < 5; i++) {
    float f = float(i), base = .16 - .2 * f;
    float h = base + (.34 - .04 * f) * (noise(vec2(p.x * (1.2 + f * .35) + f * 13., f)) - .4) + .03 * noise(vec2(p.x * 9., f));
    vec3 far = mix(vec3(.62, .48, .47), vec3(.035, .03, .07), pow((f + 1.) / 5., .75));
    vec3 same = mix(vec3(.4, .3, .36), vec3(.26, .27, .25), f / 4.);
    if (i == 3) h = mix(h, -.36 + .03 * sin(p.x * 3.), smoothstep(.8, .3, abs(p.x - .28)));
    c = mix(c, mix(same, far, on), smoothstep(.004, -.004, p.y - h));
    if (i == 2) c = mix(c, mix(vec3(.24, .2, .24), vec3(.02, .015, .035), on), smoothstep(.004, -.004, person((p - vec2(.28, -.37)) / 1.25) * 1.25));
  }
  return c;
}
`,
  },
});
