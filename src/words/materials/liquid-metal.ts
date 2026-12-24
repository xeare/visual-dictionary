import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Liquid metal',
  summary: 'Mirror blobs that flow and merge',
  meaning:
    'Metal that behaves like water: mirror-bright blobs that wobble, stretch and melt into each other. Real mercury does it, and so do shape-shifting robots in films.',
  ask: 'Make it liquid metal: a mirror-smooth chrome surface that flows, wobbles slowly, and joins nearby blobs with smooth stretching necks. Keep reflections sharp and crawling over the shape. No hard edges.',
  right: ['Blobs join with smooth necks', 'Sharp reflections bend and slide'],
  wrong: ['Separate hard chrome balls', 'Dull or grainy metal', 'Colored clear goo (that is slime)'],
  searches:
    'terminator t-1000 mercury chrome blob melting quicksilver metaballs flowing silver gallium shapeshifter gooey mirror y2k',
  confusedWith: ['metallic', 'slime', 'soft-body', 'mirror-reflections', 'fluid-simulation'],
  order: 11,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.85, .3, .14);
float join(float a, float b) { return on > .5 ? blend(a, b, .42) : min(a, b); }
float shape(vec3 p) {
  float t = time * .9;
  float d = length((p - vec3(-.05, .1, 0.)) * vec3(.62, 1.6, .8)) - .52;
  d = join(d * .8, length(p - vec3(-.38 + .05 * sin(t), .72, .05)) - .34);
  d = join(d, length(p - vec3(.36, .9 + .06 * sin(t + 1.), .0)) - .3);
  d = join(d, length(p - vec3(-.02 + .04 * sin(t * .8 + 2.), 1.42 + .04 * sin(t), .02)) - .24);
  d = join(d, length(p - vec3(.86, .32 + .03 * sin(t + 3.), .2)) - .19);
  return d * .85;
}
Material material(vec3 p, inout vec3 n) {
  return Material(vec3(.86, .88, .92), 1., .02, vec3(0.), 0., 1.15);
}
`),
  },
});
