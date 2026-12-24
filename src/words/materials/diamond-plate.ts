import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Diamond plate',
  summary: 'Steel sheet with raised slanted bars',
  meaning:
    'Metal sheet with a regular pattern of small raised bars, each turned the other way from its neighbor. The bars give shoes grip. Used on factory floors, ramps, truck beds and toolboxes. Also called tread plate.',
  ask: 'Make it diamond plate: a flat metal sheet with small raised, pointed bars in a tight regular grid, alternating between two diagonal directions, worn brighter on top. Do not use square bumps or holes.',
  right: [
    'Every bar is turned 90 degrees from its neighbors',
    'Raised bars catch light on one side and shade on the other',
  ],
  wrong: [
    'Random round dents (that is hammered metal)',
    'Holes punched through, like a grille',
    'A flat printed diamond pattern',
  ],
  searches:
    'tread plate checker plate industrial floor metal ramp truck bed toolbox factory grip anti slip steel sci-fi corridor walkway bumps',
  confusedWith: ['hammered-metal', 'normal-map', 'tiling', 'corrugated-metal', 'perforated-metal'],
  order: 145,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.13, .2, .22);
vec3 local(vec3 p) { p.y -= .76; p.xz *= turn(.32); p.yz *= turn(.62); return p; }
float tread(vec2 q) {
  if (max(abs(q.x) - 1.012, abs(q.y) - .759) > 0.) return 0.;
  vec2 u = q / .253, cell = floor(u), f = fract(u) - .5;
  f *= turn(mod(cell.x + cell.y, 2.) < .5 ? PI / 4. : -PI / 4.);
  float in_ = max(1. - abs(f.y) / .2 - f.x * f.x / .24, 0.);
  return in_ * (2. - in_);
}
float shape(vec3 p) {
  vec3 q = local(p);
  float d = box(q, vec3(1.08, .86, .045), .03);
  return on > .5 && d < .08 && q.z > 0. ? (d - .03 * tread(q.xy)) * .6 : d;
}
Material material(vec3 p, inout vec3 n) {
  vec2 q = local(p).xy;
  // Worn bright on top, with a shadow on the side away from the light.
  float bar = on * smoothstep(0., .5, tread(q)), shade = on * max(tread(q + vec2(-.03, .03)), tread(q + vec2(-.015, .015))) * (1. - bar);
  return Material(mix(vec3(.2, .21, .23) * (1. - .8 * shade), vec3(.6, .62, .65), bar), .35, .45, vec3(0.), 0., 1. - .7 * shade);
}
`),
  },
});
