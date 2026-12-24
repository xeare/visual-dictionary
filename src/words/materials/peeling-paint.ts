import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';

export default defineWord({
  name: 'Peeling paint',
  summary: 'Curling flakes showing what is underneath',
  meaning:
    'Old paint dries out, cracks and lifts away in flakes. The loose edges curl up and throw small shadows, and the gaps show bare wood or an older color underneath.',
  ask: 'Add peeling paint: cracked flakes with ragged edges that curl away from the surface and cast small shadows, and gaps showing an older coat and bare wood. Do not just paint flat blotches.',
  right: ['Flake edges lift and throw a shadow', 'Older layers visible in the gaps'],
  wrong: [
    'Flat patches of another color, with no thickness',
    'Paint missing only on corners (that is edge wear)',
    'Orange crust (that is rust)',
  ],
  searches:
    'flaking chipped old paint wall door abandoned house shabby weathered cracked curling layers distressed wood decay horror',
  confusedWith: ['edge-wear', 'gold-leaf', 'rust', 'cracked-mud'],
  order: 202,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${cells}
// The flake at p: how far inside the paint (below 0 is a gap), and a number of its own.
vec2 flake(vec2 p) {
  vec2 q = p + .06 * (vec2(noise(p * 9.), noise(p * 9. + 6.)) - .5);
  Cell c = cells(vec3(q * vec2(4.2, 2.7) + 3., .5));
  float gone = step(.52, fbm(c.id.xy * .37 + 2.) * .75 + hash(c.id) * .3);
  return vec2(gone > .5 ? -c.edge - .001 : c.edge, hash(c.id + 9.));
}
vec3 picture(vec2 p) {
  float plank = p.x / .62 + .15, k = floor(plank), side = abs(fract(plank) - .5);
  float grain = noise(vec2(p.x * 34. + 9. * k + 3. * noise(p * vec2(3., 1.) + k), p.y * 1.3));
  vec3 wood = mix(vec3(.17, .1, .06), vec3(.42, .29, .19), grain);
  float joint = smoothstep(.485, .5, side), lit = 1. - .25 * smoothstep(.44, .49, side);
  vec3 blue = vec3(.13, .42, .46) * (.93 + .14 * grain);
  vec3 c = blue;
  if (on > .5) {
    vec2 here = flake(p);
    if (here.x < 0.) {
      float old = smoothstep(.5, .52, noise(p * 4.5 + 7.) * .7 + noise(p * 15.) * .3);
      c = mix(wood, vec3(.62, .3, .1) * (.8 + .3 * grain), old);
      float shade = 0.;
      for (int i = 1; i <= 4; i++) shade += step(0., flake(p + vec2(-.018, .024) * float(i)).x) * .25;
      c *= 1. - .82 * shade;
    } else {
      // Loose flakes bend toward the viewer at their lower right and show a pale edge.
      float next = flake(p + vec2(.035, -.045)).x, loose = step(next, 0.);
      float curl = smoothstep(.2, .0, here.x) * mix(.25, 1., loose);
      c = blue * (1. + .75 * curl) + vec3(.12) * curl;
      c = mix(c, vec3(.78, .82, .76), smoothstep(.05, .02, here.x) * loose);
      c *= 1. - .75 * smoothstep(.022, .008, here.x) * (1. - loose);
    }
  }
  return c * lit * (1. - .8 * joint) * (1.12 - .16 * length(p - vec2(-.5, .4)));
}
`,
  },
});
