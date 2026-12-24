import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Bokeh',
  summary: 'Blurry lights become soft discs',
  meaning:
    'Lights far out of focus turn into round, glowing discs, in the shape of the opening in the lens. Often seen behind people in portraits at night.',
  ask: 'Add bokeh to the out-of-focus background: turn each small bright light into a clean disc with a slightly brighter edge that grows with distance from the focus.',
  right: ['Discs with clear, slightly brighter edges', 'The subject in front stays sharp'],
  wrong: ['Lights smeared into fuzzy blobs', 'Everything glowing (that is bloom)'],
  searches:
    'blurry circles lights background city night portrait christmas lights discs balls out of focus dreamy romantic',
  confusedWith: ['depth-of-field', 'bloom', 'lens-flare', 'rack-focus'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.03, .025, .06), vec3(.012, .012, .035), p.y * .5 + .5);
  for (int i = 0; i < 46; i++) {
    float f = float(i);
    vec2 at = vec2(-1.5 + 3. * hash(vec2(f, 1.)), -.55 + 1.35 * hash(vec2(f, 2.)));
    at.y = mix(at.y, floor(at.y * 6.) / 6. + .05, .7);
    vec3 tint = f < 18. ? vec3(1.5, .82, .3) : f < 28. ? vec3(1.5, .22, .16) : f < 38. ? vec3(.3, .75, 1.4) : vec3(1.3, .4, 1.);
    float bright_ = .35 + .65 * hash(vec2(f, 3.)), r = .1 + .1 * hash(vec2(f, 4.)), d = length(p - at);
    float disc = smoothstep(r, r - .012, d) * (.55 + .5 * smoothstep(r * .5, r, d));
    c += tint * bright_ * mix(1.7 * smoothstep(.016, .008, d), .4 * disc, on);
  }
  // A glass on a table, in focus
  float table = p.y + .66 + .02 * p.x;
  if (table < 0.) c = vec3(.09, .04, .02) * (1.1 + .7 * noise(vec2(p.x * 3., p.y * 40.))) + c * .1;
  vec2 q = p - vec2(.05, -.18);
  float wide = .3 + .05 * q.y, glass = box(q, vec2(wide, .52), .04), wall = abs(glass + .02) - .014;
  if (glass < 0.) {
    c = c * vec3(.85, .92, .95) + .015;
    if (q.y < .2 && glass < -.035) {
      c = mix(vec3(.95, .42, .05), vec3(.5, .1, .015), smoothstep(.2, -.5, q.y)) * (.55 + .5 * smoothstep(.3, 0., abs(q.x + .08)));
      c += vec3(.8, .5, .2) * smoothstep(.02, .0, abs(q.y - .19)) * .5;
      vec2 ice = (q - vec2(-.08, .1)) * turn(.4);
      if (box(ice, vec2(.1), .02) < 0. || box((q - vec2(.12, .04)) * turn(-.3), vec2(.09), .02) < 0.) c = c * 1.25 + .1;
    }
    c += vec3(.8) * smoothstep(.02, .0, abs(q.x + wide * .72)) * smoothstep(-.45, .1, q.y) * .5;
  }
  if (wall < 0. && q.y < .5) c = mix(c, vec3(.75, .82, .9), .4);
  return c;
}
`,
  },
});
