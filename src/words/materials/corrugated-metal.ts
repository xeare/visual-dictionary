import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Corrugated metal',
  summary: 'Sheet steel folded into waves',
  meaning:
    'Thin sheet metal pressed into long parallel waves so it stays stiff. Seen on sheds, warehouse roofs and shipping containers. From the side you see even light and dark stripes, and the edge is a wavy line.',
  ask: 'Use corrugated metal: thin sheets bent into even, parallel, rounded waves about 5 cm across, running down roofs and walls, with a wavy cut edge. Make the waves real shape, not painted stripes.',
  right: ['Even stripes of light and shadow', 'The edge of the sheet is wavy'],
  wrong: ['Flat stripes painted on a smooth wall', 'Raised separate marks (that is diamond plate)'],
  searches:
    'tin roof shed warehouse shipping container shack wavy ribbed ridged sheet siding slum barn zinc metal wall',
  confusedWith: [
    'diamond-plate',
    'normal-map',
    'displacement',
    'galvanized-spangle',
    'corrugated-cardboard',
    'perforated-metal',
    'rippled-sand',
  ],
  order: 146,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.58, .5, .24);
vec3 local(vec3 p) { p.xz *= turn(-.55); return p; }
float door(vec3 q) { return box(q - vec3(-.3, .42, .62), vec3(.25, .42, .06), .01); }
float shape(vec3 p) {
  vec3 q = local(p);
  float wave = on * .026 * sin((q.x + q.z) * 48.);
  float d = box(q - vec3(0., .55, 0.), vec3(.84, .62, .6), .01) - wave;
  vec3 r = q - vec3(0., 1.27, 0.);
  r.yz *= turn(-.3);
  d = max(d, r.y);
  d = min(d, box(r - vec3(0., on * .032 * sin(q.x * 48.), 0.), vec3(1.02, .028, .86), .005));
  return min(d, door(q)) * .6;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (door(q) < .008) {
    float plank = smoothstep(.03, .0, abs(fract(q.x * 8. + .1) - .5) - .47);
    return Material(vec3(.3, .1, .03) * (.7 + .6 * noise(q.xy * vec2(40., 4.))), 0., .7, vec3(0.), 0., 1.);
  }
  vec3 c = vec3(.5, .56, .6) * (.85 + .3 * fbm(p * 4.));
  return Material(c, .45, .4, vec3(0.), 0., .8);
}
`),
  },
});
