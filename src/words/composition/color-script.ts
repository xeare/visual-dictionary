import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Color script',
  summary: 'Each part has its own colors',
  meaning:
    'A plan of small pictures showing the main colors of every scene or level in order, so the mood changes on purpose as the story moves along.',
  ask: 'Make a color script: give each level or scene its own small palette that fits its mood, in order, and make neighbors clearly different.',
  right: ['You can tell scenes apart by color alone', 'Colors get tense or calm with the story'],
  wrong: ['Every level using the same green and blue', 'Random colors with no link to the mood'],
  searches:
    'palette mood level colors story emotion scenes same looking areas biome theme pixar planning storyboard',
  confusedWith: ['color-grading', 'selective-color', 'value-contrast', 'limited-palette'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 view(vec2 q, float i) {
  vec3 sky = vec3(.35, .62, .85), low = vec3(.75, .85, .85), land = vec3(.2, .42, .16), dark = vec3(.07, .2, .1), sun = vec3(1., .95, .7);
  if (on > .5) {
    if (i < .5) { sky = vec3(.95, .62, .5); low = vec3(1., .86, .6); land = vec3(.75, .5, .35); dark = vec3(.42, .2, .22); sun = vec3(1.2, 1.1, .8); }
    else if (i < 1.5) { sky = vec3(.3, .7, .75); low = vec3(.8, .95, .7); land = vec3(.3, .6, .12); dark = vec3(.05, .3, .16); }
    else if (i < 2.5) { sky = vec3(.2, .12, .4); low = vec3(.55, .25, .55); land = vec3(.16, .1, .32); dark = vec3(.045, .03, .12); sun = vec3(.8, .75, 1.); }
    else if (i < 3.5) { sky = vec3(.3, .015, .015); low = vec3(1., .22, .03); land = vec3(.25, .03, .02); dark = vec3(.04, .005, .008); sun = vec3(1.4, .7, .15); }
    else if (i < 4.5) { sky = vec3(.3, .36, .4); low = vec3(.5, .56, .6); land = vec3(.3, .35, .38); dark = vec3(.12, .15, .18); sun = vec3(.62, .67, .7); }
    else { sky = vec3(.98, .72, .15); low = vec3(1.1, .95, .6); land = vec3(.95, .55, .08); dark = vec3(.5, .22, .02); sun = vec3(1.4, 1.35, 1.1); }
  }
  vec3 c = mix(low, sky, smoothstep(-.1, .8, q.y));
  c = mix(c, sun, smoothstep(.13, .12, length(q - vec2(-.45 + .18 * i, .3 + .1 * sin(i * 2.)))));
  c = mix(c, mix(land, low, .45), step(q.y, .02 + .3 * noise(vec2(q.x * 2.6 + i * 9., 1.))));
  c = mix(c, land, step(q.y, -.22 + .22 * noise(vec2(q.x * 2. + i * 5., 4.))));
  float x = q.x * 2.6 + i * 1.7, tree = fract(x) - .5, tall = .3 + .35 * hash(vec2(floor(x), i));
  c = mix(c, dark, step(abs(tree), .3 * (1. - (q.y + .62) / tall)) * step(-.65, q.y) * step(.35, hash(vec2(floor(x), i + 3.))));
  return mix(c, dark, step(q.y, -.55 + .06 * sin(q.x * 5. + i)));
}
vec3 picture(vec2 p) {
  vec2 q = vec2(p.x / aspect * .5 + .5, .5 - p.y * .5), cell = floor(q * vec2(3., 2.)), f = fract(q * vec2(3., 2.));
  vec2 size = vec2(aspect * 2. / 3., 1.), edge = min(f, 1. - f) * size;
  if (min(edge.x, edge.y) < .035) return vec3(.012);
  return view(vec2((f.x * 2. - 1.) * size.x, 1. - f.y * 2.), cell.x + cell.y * 3.);
}
`,
  },
});
