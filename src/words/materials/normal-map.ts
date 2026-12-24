import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';
import { studs } from '../../pictures/shapes';

export default defineWord({
  name: 'Normal map',
  summary: 'Fake bumps, but a smooth outline',
  meaning:
    'A picture that tells light how to hit each spot, so a flat surface looks bumpy. It adds no real shape, so the outline stays perfectly smooth.',
  ask: 'Add a normal map for the small bumps: they should catch light and shade as if they were real, without adding any geometry.',
  right: ['Bumps are lit on the side facing the light', 'The outline stays smooth'],
  wrong: [
    'The outline is bumpy too (that is displacement)',
    'Bumps lit from the wrong side, looking like dents',
  ],
  searches:
    'bumpy texture flat detail surface scales stone fake depth bump map lifeless flat looking texture normals',
  confusedWith: [
    'displacement',
    'parallax',
    'roughness',
    'hand-painted-3d',
    'hammered-metal',
    'engraving',
    'diamond-plate',
    'leather-grain',
    'scales',
    'inverted-normals',
    'corrugated-metal',
    'brickwork',
    'detail-texture',
  ],
  order: 140,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${studs}
vec3 backdrop = vec3(.16, .3, .25);
Material material(vec3 p, inout vec3 n) {
  vec3 out_ = n;
  vec2 e = vec2(.01, 0.);
  vec3 slope = vec3(studs(normalize(out_ + e.xyy)) - studs(normalize(out_ - e.xyy)), studs(normalize(out_ + e.yxy)) - studs(normalize(out_ - e.yxy)), studs(normalize(out_ + e.yyx)) - studs(normalize(out_ - e.yyx))) / .02;
  n = normalize(n - slope * .1 * on);
  return Material(vec3(.85, .4, .13), 0., .42, vec3(0.), 0., 1.);
}
`),
  },
});
