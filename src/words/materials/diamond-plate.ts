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
  confusedWith: ['hammered-metal', 'normal-map', 'tiling'],
  order: 145,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.13, .2, .22);
vec3 local(vec3 p) { p.y -= .76; p.xz *= turn(.32); p.yz *= turn(.62); return p; }
float shape(vec3 p) { return box(local(p), vec3(1.08, .86, .045), .03); }
float tread(vec2 q) {
  vec2 u = q / .215 + .5, cell = floor(u), f = fract(u) - .5;
  f *= turn(mod(cell.x + cell.y, 2.) < .5 ? PI / 4. : -PI / 4.);
  return smoothstep(1., .45, abs(f.y) / .17 + f.x * f.x / .3);
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float face = on * step(.03, q.z) * step(max(abs(q.x) - .967, abs(q.y) - .752), 0.), h = tread(q.xy) * face;
  vec3 slope = vec3(tread(q.xy + vec2(.004, 0.)) * face - h, tread(q.xy + vec2(0., .004)) * face - h, 0.) / .004;
  slope.yz *= turn(-.62);
  slope.xz *= turn(-.32);
  n = normalize(n - slope * .03);
  return Material(mix(vec3(.2, .21, .23), vec3(.72, .74, .77), h), .7, .4, vec3(0.), 0., 1.);
}
`),
  },
});
