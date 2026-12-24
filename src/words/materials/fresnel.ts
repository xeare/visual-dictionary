import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Fresnel',
  summary: 'Edges reflect more than the middle',
  meaning:
    'Surfaces reflect more when seen at a shallow angle, so the edges of a round thing look brighter than its middle. Games also use it for shields and ghosts.',
  ask: 'Add a Fresnel effect: make the surface brighter the more it turns away from the camera, fading smoothly to nothing where it faces us.',
  right: ['A smooth glow that hugs every edge', 'The middle stays dark'],
  wrong: ['An even outline all around (that is an outline)', 'Light only on one side (that is rim light)'],
  searches: 'shield force field ghost hologram x ray edge glow water angle reflection rim fresnel',
  confusedWith: ['rim-light', 'sheen', 'specular-highlight', 'energy-shield', 'matcap'],
  order: 40,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.012, .02, .06);
Material material(vec3 p, inout vec3 n) {
  float facing = max(dot(n, normalize(vec3(0., 1.45, 5.2) - p)), 0.);
  return Material(vec3(.02, .05, .12), 0., .6, vec3(.15, .75, 1.6) * pow(1. - facing, 2.6) * 1.5 * on, 0., .5);
}
`),
  },
});
