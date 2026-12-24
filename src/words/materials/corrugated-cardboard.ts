import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Corrugated cardboard',
  summary: 'Wavy paper between two flat sheets',
  meaning:
    'The stuff shipping boxes are made of: a wavy sheet of brown paper glued between two flat ones. From the front it looks plain, but any cut edge shows a row of small wave-shaped holes.',
  ask: 'Make it corrugated cardboard: matte brown paper, faint parallel ridges on the flat side, and cut edges showing a wavy sheet sandwiched between two flat ones with open gaps. Do not leave cut edges solid.',
  right: ['A wavy line with gaps along the cut edge', 'Dull brown with faint lines'],
  wrong: ['A solid brown edge like wood', 'Metal sheets with big open waves (that is corrugated metal)'],
  searches:
    'box shipping parcel package carton brown paper moving delivery amazon recycled boxes diy craft packaging',
  confusedWith: ['corrugated-metal', 'papercraft', 'bubble-wrap', 'wood-grain'],
  order: 149,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.2, .5, .5);
float solid(vec2 q) {
  float wave = .095 * sin(q.x * 17.), slope = .095 * 17. * cos(q.x * 17.);
  return min(.122 - abs(q.y), abs(q.y - wave) / sqrt(1. + slope * slope) - .02);
}
float board(vec3 q, float seed) {
  float d = box(q, vec3(1.02, .15, .62), .006);
  if (on > .5) d = max(d, min(solid(q.xy + vec2(seed, 0.)), q.z - .1));
  return d;
}
vec3 layer(vec3 p, float i) { p -= vec3(.05 * sin(i * 4.), .16 + .325 * i, 0.); p.xz *= turn(.2 - .16 * i); return p; }
float shape(vec3 p) {
  float d = board(layer(p, 0.), 0.);
  d = min(d, board(layer(p, 1.), .13));
  d = min(d, board(layer(p, 2.), .3));
  return min(d, board(layer(p, 3.), .22)) * .7;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p;
  for (int i = 0; i < 4; i++) { vec3 l = layer(p, float(i)); if (abs(l.y) < .1625) q = l; }
  vec3 c = vec3(.55, .34, .17) * (.85 + .3 * noise(q * vec3(8., 60., 60.)));
  c *= 1. - on * .1 * (.5 + .5 * sin(q.x * 17. * 2.)) * step(.5, n.y);
  c *= mix(1., smoothstep(.1, .6, q.z) * .75 + .25, on * step(abs(q.y), .145));
  return Material(c, 0., .9, vec3(0.), 0., 1.);
}
`),
  },
});
