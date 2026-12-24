import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Wood grain',
  summary: 'Growth rings running through wood',
  meaning:
    'The lines in wood are the tree’s growth rings, cut through. A sawn end shows circles; the long sides show stripes and pointed arches. The same rings must line up around every edge of the piece.',
  ask: 'Add wood grain: curved rings on sawn ends and long wavering stripes along the sides, lining up across the edges, with a satin finish. Do not wrap one flat stripe picture around every side.',
  right: ['Rings on the cut end, stripes along the length', 'Lines carry on around the corners'],
  wrong: [
    'Plain brown that could be plastic',
    'The same stripes on every side, even the cut end',
    'Perfectly straight, even stripes',
  ],
  searches:
    'wooden plank timber lumber tree rings growth rings oak pine lines on wood brown plastic looking wood table texture carpentry',
  confusedWith: [
    'marble-veining',
    'tiling',
    'anisotropy',
    'banded-agate',
    'damascus-steel',
    'wicker',
    'bone',
    'tree-bark',
    'corrugated-cardboard',
  ],
  order: 182,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.3, .42, .3);
vec3 local(vec3 p) { p.y -= .62; p.xz *= turn(-.72); return p; }
float shape(vec3 p) { return box(local(p), vec3(.62, .62, 1.05), .045); }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  vec3 bent = q + .1 * (vec3(noise(q * vec3(2.4, 2.4, .9)), noise(q * vec3(2.4, 2.4, .9) + 9.), 0.) - .5);
  float r = length(bent.xy - vec2(.12, -.5) + vec2(bent.z * .12, bent.z * .06)) * 10.;
  float ringed = fract(r + noise(q * 3.) * .35);
  float late = smoothstep(.35, .93, ringed) * smoothstep(1., .95, ringed);
  float pores = smoothstep(.62, .8, noise(q * vec3(60., 60., 5.)));
  vec3 wood = mix(vec3(.72, .42, .19), vec3(.3, .115, .035), late * .9) * (1. - pores * .22);
  return Material(mix(vec3(.56, .31, .13), wood, on), 0., .5, vec3(0.), 0., .8);
}
`),
  },
});
