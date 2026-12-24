import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Water stains',
  summary: 'Brown rings left by dried leaks',
  meaning:
    'Marks left where water soaked in and dried. Each stain is pale brown with a darker, crisp, wavy outline, often several nested inside each other, with streaks running down. Seen on ceilings, wallpaper and concrete.',
  ask: 'Add water stains: pale yellow-brown blotches with thin, darker, wavy outlines nested like old shorelines, plus faint streaks running down from the leak. Keep the centers light. The surface stays flat and dry.',
  right: ['The outline is darker than the inside', 'Several outlines nested together'],
  wrong: [
    'Dirt packed into corners (that is grime)',
    'Dark, shiny, wet patches (that is wetness)',
    'An even brown blur',
  ],
  searches:
    'leak ceiling damp damage abandoned house horror old wallpaper coffee ring moldy tea brown patches haunted hospital',
  confusedWith: ['grime', 'wetness', 'rust', 'wax-drips', 'concrete'],
  order: 213,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float edge(vec2 p, vec2 at, float size, float seed) {
  vec2 q = (p - at) * vec2(1., .85);
  return length(q) - size - .3 * size * (fbm(p * 2.6 + seed) - .47) * 2. - .05 * (noise(p * 13. + seed) - .5);
}
vec3 stain(vec3 c, float d) {
  if (d > .02) return c;
  float inside = smoothstep(.006, -.006, d);
  vec3 tint = vec3(.9, .78, .55) - .12 * smoothstep(-.12, .0, d);
  float line = smoothstep(.013, .0, abs(d + .006)) + .45 * smoothstep(.035, .0, -d) * inside;
  return c * mix(vec3(1.), tint, inside) * mix(vec3(1.), vec3(.45, .26, .1), clamp(line, 0., 1.) * .8);
}
vec3 picture(vec2 p) {
  float stripe = fract(p.x * 2.6 + .25), y = p.y * 2.6 + .5 * mod(floor(p.x * 2.6 + .25), 2.);
  vec3 c = mix(vec3(.62, .72, .62), vec3(.72, .8, .7), step(.5, stripe));
  vec2 q = vec2((stripe - .25) / 2.6, (fract(y) - .5) / 2.6);
  float leaf = min(length(vec2(abs(q.x) - .035, q.y) * vec2(1., .55)) - .02, length(q * vec2(1., .6) - vec2(0., .03)) - .02);
  c = mix(c, vec3(.4, .55, .48), smoothstep(.003, -.003, leaf));
  if (on > .5 && p.y < .8) {
    float d = edge(p, vec2(-.55, .62), .62, 2.);
    c = stain(stain(stain(c, d), d + .16 + .06 * noise(p * 3.)), d + .33 + .1 * noise(p * 4.));
    float e = edge(p, vec2(.95, .3), .3, 9.);
    c = stain(stain(c, e), e + .11);
    c = stain(c, edge(p, vec2(.42, -.55), .17, 21.));
    float run = smoothstep(.5, .8, noise(vec2(p.x * 13., p.y * .7 + 4.))) * smoothstep(.75, .3, abs(p.x + .55)) * smoothstep(-1., .3, p.y) * smoothstep(.0, .1, d);
    c *= mix(vec3(1.), vec3(.68, .5, .3), run * .75);
  }
  float trim = p.y - .8;
  if (trim > 0.) c = vec3(.86, .84, .78) * (.72 + .35 * smoothstep(.0, .05, abs(trim - .09)));
  else c *= mix(.6, 1., smoothstep(.0, -.09, trim));
  return c * (.92 + .1 * noise(p * 60.)) * (1.05 - .16 * length(p));
}
`,
  },
});
