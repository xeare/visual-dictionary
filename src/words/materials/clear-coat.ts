import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Clear coat',
  summary: 'Glossy lacquer over a duller color',
  meaning:
    'A thin transparent varnish on top of another surface. You see sharp reflections from the varnish and a soft shine from the paint below it, like a car or a lacquered toy.',
  ask: 'Add a clear coat: a thin, perfectly smooth transparent layer with sharp reflections, over a base that keeps its own softer shine.',
  right: ['A sharp highlight sitting on a soft one', 'The base color stays rich'],
  wrong: ['The whole thing turning into a mirror', 'Only one soft highlight'],
  searches: 'car paint varnish lacquer candy glossy nail polish wax polished toy layered shiny carbon fiber',
  confusedWith: [
    'roughness',
    'specular-highlight',
    'metallic',
    'metal-flakes',
    'obsidian',
    'mother-of-pearl',
    'chitin',
    'carbon-fiber',
  ],
  order: 50,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.42, .44, .47);
float shape(vec3 p) {
  // A toy car
  vec3 q = p - vec3(0., .5, 0.);
  q.xz *= turn(-.62);
  float body = box(q, vec3(1.12, .26, .5), .2);
  float cabin = box(q - vec3(-.08, .38, 0.), vec3(.55, .28, .4), .22);
  float shell = blend(body, cabin, .16);
  vec3 w = vec3(abs(q.x) - .66, q.y + .24, abs(q.z) - .46);
  float wheel = cylinder(w.xzy, .25, .09) - .02;
  return min(max(shell, -(cylinder(w.xzy, .3, .2))), wheel);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p - vec3(0., .5, 0.);
  q.xz *= turn(-.62);
  vec3 w = vec3(abs(q.x) - .66, q.y + .24, abs(q.z) - .46);
  if (cylinder(w.xzy, .25, .09) < .03) return Material(length(w.xy) < .12 ? vec3(.5) : vec3(.02), 0., .7, vec3(0.), 0., .5);
  bool glass = q.y > .3 && abs(n.y) < .62;
  if (glass) return Material(vec3(.02, .03, .04), 0., .3, vec3(0.), on, 1.);
  return Material(vec3(.62, .02, .05), .35, .62, vec3(0.), on, 1.);
}
`),
  },
});
