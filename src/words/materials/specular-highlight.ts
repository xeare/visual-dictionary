import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Specular highlight',
  summary: 'The bright spot of a lamp',
  meaning:
    'The small bright spot where a surface reflects the light source straight at you. It moves as you move, and tells you how shiny the surface is.',
  ask: 'Add a specular highlight: a small, bright spot where the surface reflects the light toward the camera, following the camera as it moves.',
  right: ['One bright spot facing the light', 'It slides as the camera moves'],
  wrong: ['A white blob painted on that never moves', 'Highlights on the shaded side'],
  searches: 'shiny spot white dot gloss glint sparkle eye shine highlight lifeless flat chalky dead specular',
  confusedWith: ['roughness', 'clear-coat', 'fresnel', 'chatoyancy'],
  order: 30,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.62, .5, .2);
float shape(vec3 p) {
  // An apple
  float r = length(p.xz);
  float body = length(vec2(r - .3, (p.y - .52) * .95)) - .48 + .04 * smoothstep(.5, 0., p.y);
  return min(body, capsule(p, vec3(0., .79, 0.), vec3(.09, 1.26, 0.), .035));
}
Material material(vec3 p, inout vec3 n) {
  bool stalk = length(p.xz) < .16 && p.y > .76;
  vec3 light = normalize(vec3(-.55, .85, .6)), h = normalize(light + normalize(vec3(0., 1.45, 5.2) - p));
  vec3 spot = vec3(3.) * smoothstep(.955, .975, dot(n, h)) * on;
  return Material(stalk ? vec3(.1, .05, .02) : vec3(.62, .03, .03), 0., .8, stalk ? vec3(0.) : spot, 0., 0.);
}
`),
  },
});
