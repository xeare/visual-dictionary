import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Metallic',
  summary: 'Looks like metal, not plastic',
  meaning:
    'Metal has no color of its own apart from its reflections, which it tints. Plastic shows its own color with plain white shine on top.',
  ask: "Make it metallic: tint its reflections with the metal's color and give it no plain color underneath. Something around it must be there to reflect.",
  right: ['Reflections take on the color of the metal', 'Dark areas are really dark'],
  wrong: ['Flat gray or yellow paint that is meant to be metal', 'White highlights on a gold object'],
  searches:
    'metal gold golden copper steel silver chrome brass iron shiny reflective plastic looking metalness',
  confusedWith: [
    'roughness',
    'fresnel',
    'mirror-reflections',
    'steampunk',
    'hammered-metal',
    'metal-flakes',
    'heat-tint',
    'gold-leaf',
    'brushed-metal',
    'liquid-metal',
  ],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.36, .28, .2);
float shape(vec3 p) {
  // A goblet
  float cup = max(abs(length((p - vec3(0., 1.15, 0.)) * vec3(1., .85, 1.)) - .55) - .035, p.y - 1.42);
  float stem = capsule(p, vec3(0., .1, 0.), vec3(0., .6, 0.), .07);
  float knot = length((p - vec3(0., .42, 0.)) * vec3(1., 1.3, 1.)) - .15;
  float foot = cylinder(p - vec3(0., .05, 0.), .42, .02) - .03;
  return blend(blend(cup, blend(stem, knot, .08), .1), foot, .22);
}
Material material(vec3 p, inout vec3 n) { return Material(vec3(1., .62, .18), on, mix(.35, .16, on), vec3(0.), 0., 1.); }
`),
  },
});
