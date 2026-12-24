import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Opalescence',
  summary: 'Milky stone with flashes of color',
  meaning:
    'A cloudy, pale stone with patches of pure green, blue, orange and pink glowing inside it, as in an opal. Each patch lights up and changes color as the stone or the viewer moves.',
  ask: 'Make it opalescent like a precious opal: a milky body with separate patches of vivid color at different depths inside, each changing hue with the viewing angle. Keep the surface smooth and polished.',
  right: ['Separate patches of color inside a cloudy body', 'Patches change as you move'],
  wrong: [
    'Smooth rainbow bands over the surface (that is iridescence)',
    'Fixed, painted confetti',
    'A plain white glow',
  ],
  searches:
    'opal fire play of color milky gem jewel moonstone rainbow patches glowing inside stone fantasy crystal magic pendant',
  confusedWith: [
    'iridescence',
    'subsurface-scattering',
    'inclusions',
    'chatoyancy',
    'faceted-gem',
    'mother-of-pearl',
    'holographic-foil',
  ],
  order: 82,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.045, .045, .07);
const vec3 middle = vec3(0., .86, 0.);
float bezel(vec3 q) { return length(vec2((length(q.xy / vec2(.98, .78)) - 1.) * .78, q.z)) - .07; }
float shape(vec3 p) {
  vec3 q = p - middle;
  return min((length(q / vec3(.97, .77, .42)) - 1.) * .42, bezel(q));
}
Material material(vec3 p, inout vec3 n) {
  if (bezel(p - middle) < .004) return Material(vec3(.95, .68, .3), 1., .2, vec3(0.), 0., 1.);
  vec3 way = normalize(p - vec3(0., 1.45, 5.2)), inside = refract(way, n, 1. / 1.45), fire = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    vec3 at = p + inside * (.05 + .13 * layer);
    at += .16 * (vec3(noise(at * 5.), noise(at * 5. + 4.), noise(at * 5. + 8.)) - .5);
    Cell c = cells(at * (5. - layer) + layer * 9.);
    float lit = smoothstep(.3, .85, .5 + .5 * sin(6.28 * hash(c.id + 5.) + time * .7 + n.x * 2.5));
    vec3 hue = .5 + .5 * cos(6.28 * (hash(c.id) + n.y * .25 + time * .04 + vec3(0., .33, .67)));
    fire += hue * hue * lit * smoothstep(-.02, .34, c.edge) * (.95 - .2 * layer);
  }
  vec3 milk = vec3(.62, .72, .76);
  return Material(mix(milk, milk * vec3(.6, .68, .74), on), 0., .3, fire * on * .95, 1., 1.);
}
`),
  },
});
