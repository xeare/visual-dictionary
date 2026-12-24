import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Cast iron',
  summary: 'Heavy black metal with sandy grain',
  meaning:
    'Iron poured into a sand mold, so its skin keeps the rough, pebbly texture of the sand. It is thick, nearly black and has a dull, greasy shine. Seen on skillets, stoves, manhole covers and old cannons.',
  ask: 'Make it cast iron: thick, nearly black metal with rounded edges, a fine pebbly sand-cast bumpiness all over, and a broad dull shine. Do not make it smooth, thin or silvery.',
  right: ['Fine, even pebbly bumps', 'Broad, dull shine on near-black metal'],
  wrong: [
    'Mirror-smooth black that looks like plastic',
    'Orange crust (that is rust)',
    'Large round dents (that is hammered metal)',
  ],
  searches:
    'skillet frying pan stove cannon manhole anvil black heavy metal dutch oven kettle rough grainy blacksmith',
  confusedWith: ['hammered-metal', 'roughness', 'rust', 'concrete'],
  order: 143,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.7, .62, .5);
vec3 tilt(vec3 p) { p -= vec3(-.22, .8, 0.); p.yz *= turn(-1.02); p.xz *= turn(.3); return p; }
float shape(vec3 p) {
  vec3 q = tilt(p);
  float r = length(q.xz), d = cylinder(q, .74 + .12 * q.y, .1) - .035;
  d = max(d, -(cylinder(q - vec3(0., .16, 0.), .655 + .12 * q.y, .13) - .02));
  d = max(d, -(length(q - vec3(0., .17, .76)) - .1));
  float handle = box(q - vec3(1.08, .05, 0.), vec3(.42, .035, .085 + .04 * smoothstep(1.1, 1.45, q.x)), .03);
  handle = max(handle, -(length((q.xz - vec2(1.36, 0.)) * vec2(.6, 1.)) - .045));
  return blend(d, handle, .08) * .85;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = tilt(p) * 52.;
  float k = noise(q);
  vec3 slope = vec3(noise(q + vec3(.2, 0., 0.)), noise(q + vec3(0., .2, 0.)), noise(q + vec3(0., 0., .2))) - k;
  n = normalize(n - on * slope * .75);
  return Material(vec3(.035, .034, .036) * mix(1., .7 + .6 * k, on), .3, mix(.1, .46, on), vec3(0.), 0., mix(1., 1.5, on));
}
`),
  },
});
