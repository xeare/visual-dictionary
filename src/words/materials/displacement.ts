import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';
import { studs } from '../../pictures/shapes';

export default defineWord({
  name: 'Displacement',
  summary: 'Real bumps that change the outline',
  meaning:
    'The surface is actually pushed in and out, so bumps cast shadows and stick out at the edges. It costs more than a normal map but holds up close.',
  ask: 'Use displacement: actually push the surface in and out along its bumps so they break the outline and shadow each other.',
  right: ['The outline itself is bumpy', 'Bumps cast small shadows'],
  wrong: ['Bumps inside a perfectly smooth outline (that is a normal map)', 'Cracks opening between faces'],
  searches:
    'spiky bumpy real geometry tessellation height map lumpy rocky bark sculpted silhouette detail deep',
  confusedWith: [
    'normal-map',
    'parallax',
    'hammered-metal',
    'greebles',
    'heightmap',
    'corrugated-metal',
    'tree-bark',
    'barnacles',
  ],
  order: 150,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${studs}
vec3 backdrop = vec3(.3, .27, .4);
float shape(vec3 p) {
  vec3 q = p - vec3(0., .8, 0.);
  float d = length(q) - .72;
  if (d > .3) return d - .14;
  return (d - .11 * studs(normalize(q)) * on) * mix(1., .55, on);
}
Material material(vec3 p, inout vec3 n) { return Material(vec3(.85, .4, .13), 0., .42, vec3(0.), 0., 1.); }
`),
  },
});
