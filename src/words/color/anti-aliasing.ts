import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Anti-aliasing',
  summary: 'Smooth edges, not staircases',
  meaning:
    'Slanted edges on a screen look like tiny stairs and shimmer when they move. Anti-aliasing blends the pixels along the edge so it looks smooth.',
  ask: 'Turn on anti-aliasing so slanted and thin edges look smooth and do not shimmer in motion, without blurring the rest of the picture.',
  right: ['In-between shades along slanted edges', 'Thin wires stay unbroken'],
  wrong: ['The whole picture going soft', 'Ghost trails behind moving things'],
  searches:
    'jagged edges jaggies stairs pixelated lines shimmer shimmering flicker taa msaa fxaa smooth crawling aliasing',
  confusedWith: ['sharpening', 'pixel-art', 'blocky-shadows', 'ghosting', 'pixel-shimmer'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 sight(vec2 p) {
  // A ship's mast with rigging, magnified until its pixels show
  vec3 c = mix(vec3(.93, .72, .45), vec3(.3, .55, .75), smoothstep(-.9, .9, p.y));
  c = mix(c, vec3(1., .95, .8), step(length(p - vec2(-.62, .35)), .27));
  float sail = max(max(p.x * .92 + p.y * .4 - .62, -p.x + .13), -p.y - .42);
  c = mix(c, vec3(.92, .9, .86), step(sail, 0.));
  c = mix(c, vec3(.75, .12, .08), step(max(max(-p.x * .9 + p.y * .5 - .72, p.x - .0), -p.y - .42), 0.) );
  float ink = abs(p.x - .06) - .035;
  ink = min(ink, abs(p.x * .74 + p.y * .67 - .78) - .011);
  ink = min(ink, abs(-p.x * .8 + p.y * .6 - .72) - .011);
  float hull = max(-p.y - .85 + .12 * abs(p.x) * 0., max(p.y + .5 - .12 * p.x * p.x, abs(p.x) - 1. - .35 * p.y));
  ink = min(ink, hull);
  c = mix(c, vec3(.05, .035, .05), step(ink, 0.));
  return mix(c, vec3(.06, .2, .32), step(p.y + .8 - .02 * sin(p.x * 14.), 0.));
}
vec3 picture(vec2 p) {
  const float size = 1. / 21.;
  vec2 cell = floor(p / size) * size;
  vec3 c = sight(cell + size * .5);
  if (on > .5) {
    c = vec3(0.);
    for (int i = zero; i < 64; i++) c += sight(cell + size * (vec2(i % 8, i / 8) + .5) / 8.) / 64.;
  }
  return c;
}
`,
  },
});
