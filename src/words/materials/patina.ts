import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Patina',
  summary: 'Blue-green crust on old copper',
  meaning:
    'Copper, bronze and brass turn blue-green and chalky with age. The green gathers in hollows and runs down in streaks, while raised parts that get touched stay bare. The Statue of Liberty is covered in it. Also called verdigris.',
  ask: 'Add a patina: matte blue-green crust in the hollows and in streaks running down, with warm bare copper showing on the raised, rubbed parts. Do not paint it one flat green.',
  right: ['Pale blue-green, chalky and dull', 'Copper still shows on the nose, brow and other raised parts'],
  wrong: [
    'One flat coat of green paint',
    'Orange crust on iron (that is rust)',
    'Soft, fuzzy green growth (that is moss)',
  ],
  searches:
    'verdigris green copper statue of liberty bronze aged old metal oxidized turquoise teal weathered antique roof dome',
  confusedWith: ['rust', 'moss', 'grime'],
  order: 214,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${bust}
vec3 backdrop = vec3(.62, .4, .3);
float shape(vec3 p) { return bust(p); }
Material material(vec3 p, inout vec3 n) {
  float hollow = 1. - smoothstep(.0, .11, shape(p + n * .12) );
  float open = shape(p + n * .16) / .16;
  float streaks = fbm(vec2(atan(p.x, p.z) * 9., p.y * 1.3));
  float raised = smoothstep(.62, 1.05, open + n.z * .22 - .1);
  float green = on * smoothstep(.52, .62, streaks * .75 + fbm(p * 5.) * .5 + .12 + hollow * .25 - raised * .22);
  vec3 crust = mix(vec3(.1, .36, .3), vec3(.36, .72, .6), fbm(p * 9.));
  return Material(mix(vec3(.86, .38, .2), crust, green), 1. - green, mix(.3, .95, green), vec3(0.), 0., 1.);
}
`),
  },
});
