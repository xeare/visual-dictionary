import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Tree bark',
  summary: 'Rough ridges with deep upright cracks',
  meaning:
    'The outer skin of a tree. As the trunk grows wider, the bark splits into tall, rough ridges with deep, dark cracks between them that branch and join. It is not the smooth pattern you see on cut wood.',
  ask: 'Add tree bark: thick, rough, upright ridges that fork and rejoin, broken by short cross cracks, with deep dark gaps. Give it real depth so the outline is uneven. No wood grain lines.',
  right: ['Deep cracks that mostly run upward', 'An uneven, bumpy outline'],
  wrong: ['Smooth lines and rings (that is wood grain)', 'Black square blocks (that is charring)'],
  searches: 'tree trunk oak forest log rough brown cracks ridges stump nature woods pine branch treant',
  confusedWith: ['wood-grain', 'charring', 'wrinkled-skin', 'displacement', 'moss'],
  order: 183,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.5, .62, .66);
float body(vec3 p) {
  float a = atan(p.x, p.z), r = length(p.xz);
  float flare = .52 + .3 * exp(-p.y * 3.2) * (.75 + .25 * cos(a * 5. + .6)) + .02 * cos(a * 3.);
  float d = (r - flare) * .8;
  return blend(d, capsule(p, vec3(.3, .95, .1), vec3(.98, 1.32, .25), .13), .14);
}
float ridge(vec3 p) {
  float a = atan(p.x, p.z);
  vec2 u = vec2(a * 4.6, p.y * 1.7);
  u += .55 * vec2(noise(u * 2.2), noise(u * 2.2 + 30.));
  float up = smoothstep(.0, .24, abs(noise(u) - .5) * 1.7) * smoothstep(.0, .2, abs(noise(u * vec2(1.6, 1.3) + 40.) - .5) * 1.8);
  float across = smoothstep(.0, .12, abs(noise(vec2(a * 5. + 3., p.y * 9.)) - .5));
  return up * mix(.72, 1., across);
}
float shape(vec3 p) {
  float d = body(p);
  if (on > .5 && d < .13) d -= .1 * ridge(p) + .012 * noise(p * 26.);
  return max(d, p.y - 1.62) * .62;
}
Material material(vec3 p, inout vec3 n) {
  if (p.y > 1.605) {
    float r = length(p.xz) + .03 * noise(p * 5.);
    return Material(mix(vec3(.75, .5, .27), vec3(.5, .28, .12), .5 + .5 * sin(r * 95.)), 0., .8, vec3(0.), 0., 1.);
  }
  float k = ridge(p);
  vec3 bark = mix(vec3(.035, .02, .014), vec3(.34, .24, .17), k) * (.65 + .7 * noise(p * vec3(24., 7., 24.)));
  bark = mix(bark, vec3(.3, .32, .2), .5 * smoothstep(.55, .75, fbm(p * 3.)) * k);
  return Material(mix(vec3(.24, .155, .1), bark, on), 0., .9, vec3(0.), 0., 1.);
}
`),
  },
});
