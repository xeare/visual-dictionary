import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Roughness',
  summary: 'How blurry the shine is',
  meaning:
    'Low roughness gives sharp, mirror-like reflections. High roughness spreads the same light into a soft, wide glow. It is the main control over how polished something looks.',
  ask: 'Raise the roughness: spread reflections into a soft, wide sheen with no sharp shapes in them, as on unpolished stone or worn metal.',
  right: ['Highlights are wide with soft edges', 'You cannot make out what is reflected'],
  wrong: ['The whole object getting darker', 'Bumps added to the surface (that is a normal map)'],
  searches:
    'matte dull satin polished glossy smooth rough unpolished shiny too shiny plastic wet looking blurry reflections finish',
  confusedWith: [
    'metallic',
    'glossy-reflections',
    'specular-highlight',
    'leather-grain',
    'brushed-metal',
    'cast-iron',
    'surface-imperfections',
  ],
  order: 20,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.5, .47, .42);
Material material(vec3 p, inout vec3 n) { return Material(vec3(.62, .66, .72), 1., mix(.03, .62, on), vec3(0.), 0., 1.); }
`),
  },
});
