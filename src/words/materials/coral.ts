import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Coral',
  summary: 'Winding ridges on a sea rock',
  meaning:
    'Hard shapes built by tiny sea animals. Brain coral is a rounded lump covered in winding ridges and valleys, like a maze. Others grow as branches, fans or tubes, often in bright pinks and oranges.',
  ask: 'Add brain coral: a rounded lump covered in even, winding ridges that twist like a maze without crossing, with darker, contrasting valleys and a matte, slightly fuzzy surface. Use bright underwater colors.',
  right: ['Ridges wind like a maze', 'Valleys have a second, darker color'],
  wrong: [
    'Straight, parallel ridges',
    'Separate round holes (that is foam rubber)',
    'A smooth rock painted pink',
  ],
  searches:
    'reef ocean sea underwater brain coral maze labyrinth reaction diffusion turing pattern fish aquarium pink alien',
  confusedWith: ['barnacles', 'foam-rubber', 'bone', 'voronoi-cells'],
  order: 196,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.05, .34, .5);
float maze(vec3 p) {
  vec3 q = p * 13. + 1.1 * vec3(noise(p * 3.), noise(p * 3. + 9.), noise(p * 3. + 20.));
  return dot(sin(q), cos(q.yzx));
}
float lump(vec3 p) {
  float d = length((p - vec3(-.12, .42, 0.)) * vec3(.95, 1.05, 1.)) - .86;
  d = blend(d, length(p - vec3(.78, .28, .25)) - .42, .12);
  return blend(d, p.y + .02, .1);
}
float shape(vec3 p) {
  float d = lump(p);
  if (on > .5 && d < .12 && p.y > .03) d -= .075 * smoothstep(-.55, .45, -abs(maze(p)) + .5) * smoothstep(.03, .15, p.y);
  return d * .65;
}
Material material(vec3 p, inout vec3 n) {
  float up = smoothstep(-.35, .3, -abs(maze(p)) + .5), line = smoothstep(.16, .05, abs(maze(p)));
  vec3 c = mix(vec3(.05, .24, .2), vec3(.95, .3, .27), up);
  c = mix(c, vec3(.7, .13, .2), line * .6) * (.85 + .3 * noise(p * 45.));
  c = mix(vec3(.8, .27, .25), c, on);
  return Material(mix(vec3(.3, .35, .3), c, smoothstep(.03, .13, p.y)), 0., .8, vec3(0.), 0., 1.);
}
`),
  },
});
